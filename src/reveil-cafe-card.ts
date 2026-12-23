import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, MachineEntities, ProgramSlot, ReveilCafeCardConfig } from "./types";
import { DESCALING_AFTER, autoOffSeconds, deviceName, machineEntities, programs } from "./machine";
import { localizer, type Localizer } from "./localize";
import { jug, type Phase } from "./jug";
import { styles } from "./styles";
import "./editor";

const VERSION = "0.1.0"; // x-release-please-version
/** How often the auto-off countdown is redrawn between two readings. */
const TICK_MS = 15_000;
/** How long a done or failed action stays shown. */
const FEEDBACK_MS = 4_000;
const PHASES: Phase[] = ["standby", "brewing", "keep_warm", "pairing"];

console.info(`%c TEFAL-REVEIL-CAFE-CARD %c ${VERSION} `, "color:#fff;background:#f2a900;font-weight:700", "color:#f2a900");

@customElement("tefal-reveil-cafe-card")
export class ReveilCafeCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: ReveilCafeCardConfig;
  @state() private _ask?: "start" | "reset";
  @state() private _busy = false;
  @state() private _feedback?: { ok: boolean; text: string };
  @state() private _now = Date.now();
  private _entities: MachineEntities = {};
  private _timer?: number;
  private _feedbackTimer?: number;

  static styles = styles;

  static getConfigElement() {
    return document.createElement("tefal-reveil-cafe-card-editor");
  }

  static getStubConfig(): Partial<ReveilCafeCardConfig> {
    return {};
  }

  setConfig(config: ReveilCafeCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
  }

  getCardSize(): number {
    return 3 + (this._config?.show_programs !== false ? 2 : 0) + (this._config?.show_maintenance !== false ? 2 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._timer = window.setInterval(() => (this._now = Date.now()), TICK_MS);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
    window.clearTimeout(this._feedbackTimer);
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    if ([...changed.keys()].some((key) => key !== "hass")) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    if (!old || !this.hass || old.entities !== this.hass.entities) return true;
    return Object.values(this._entities).some((id) => old.states[id] !== this.hass!.states[id]);
  }

  protected willUpdate(): void {
    if (this.hass) this._entities = machineEntities(this.hass, this._config?.device);
    // A start confirmation outlives no change of phase: the machine may have been started by hand.
    if (this._ask === "start" && this._phase() !== "standby") this._ask = undefined;
  }

  private get _t(): Localizer {
    return localizer(this.hass?.locale?.language ?? this.hass?.language);
  }

  private _state(key: keyof MachineEntities) {
    const id = this._entities[key];
    return id ? this.hass?.states[id] : undefined;
  }

  private _phase(): Phase {
    const phase = this._state("phase")?.state as Phase | undefined;
    return phase && PHASES.includes(phase) ? phase : "unavailable";
  }

  private async _run(action: () => Promise<unknown>, done?: string): Promise<void> {
    this._busy = true;
    this._ask = undefined;
    try {
      await action();
      if (done) this._show(true, done);
    } catch {
      this._show(false, this._t("failed"));
    } finally {
      this._busy = false;
    }
  }

  private _show(ok: boolean, text: string): void {
    this._feedback = { ok, text };
    window.clearTimeout(this._feedbackTimer);
    this._feedbackTimer = window.setTimeout(() => (this._feedback = undefined), FEEDBACK_MS);
  }

  private _switch(on: boolean) {
    return this._run(() =>
      this.hass!.callService("switch", on ? "turn_on" : "turn_off", { entity_id: this._entities.coffee }),
    );
  }

  private _press(key: "sync_clock" | "reset_descaling", done: string) {
    return this._run(() => this.hass!.callService("button", "press", { entity_id: this._entities[key] }), done);
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const t = this._t;
    if (!this._entities.phase && !this._entities.coffee) {
      return html`<ha-card>
        <div class="status">
          <div class="big">${t("not_found")}</div>
          <div class="sub">${t("not_found_hint")}</div>
        </div>
      </ha-card>`;
    }
    const phase = this._phase();
    const name = this._config.name || deviceName(this.hass, this._config.device) || "Réveil Café";
    return html`<ha-card>
      <div class="head">
        <div class="name">${name}</div>
      </div>
      ${this._renderHero(phase)}
      ${this._config.show_programs !== false ? this._renderPrograms() : nothing}
      ${this._config.show_maintenance !== false ? this._renderMaintenance(phase) : nothing}
    </ha-card>`;
  }

  private _renderHero(phase: Phase): TemplateResult {
    const t = this._t;
    const on = this._state("coffee")?.state === "on";
    const seconds = autoOffSeconds(this.hass!, this._entities.auto_off, this._now);
    const sub =
      phase === "unavailable"
        ? t("unavailable_hint")
        : phase === "pairing"
          ? t("pairing_hint")
          : on && seconds
            ? t("off_in", { min: Math.ceil(seconds / 60) })
            : t("ready_hint");
    const canSwitch = Boolean(this._entities.coffee) && phase !== "unavailable" && phase !== "pairing";
    return html`
      <div class="hero">
        ${jug(phase)}
        <div class="status">
          <div class="big">${t(phase)}</div>
          <div class="sub">${sub}</div>
          ${canSwitch && this._ask !== "start"
            ? html`<div class="actions">
                ${on
                  ? html`<button class="danger" ?disabled=${this._busy} @click=${() => this._switch(false)}>
                      ${t("stop")}
                    </button>`
                  : html`<button class="primary" ?disabled=${this._busy} @click=${() => (this._ask = "start")}>
                      ${t("start")}
                    </button>`}
              </div>`
            : nothing}
        </div>
      </div>
      ${this._ask === "start"
        ? html`<div class="confirm" role="alertdialog">
            <strong>${t("confirm_title")}</strong>
            ${t("confirm_text")}
            <div class="actions">
              <button class="primary" ?disabled=${this._busy} @click=${() => this._switch(true)}>
                ${t("confirm_start")}
              </button>
              <button @click=${() => (this._ask = undefined)}>${t("cancel")}</button>
            </div>
          </div>`
        : nothing}
      ${this._feedback && !this._feedback.ok ? html`<div class="error">${this._feedback.text}</div>` : nothing}
    `;
  }

  private _renderPrograms(): TemplateResult | typeof nothing {
    const t = this._t;
    const next = this._state("next_program");
    if (!next) return nothing;
    const slots = programs(this.hass!, this._entities.next_program);
    const start = Date.parse(next.state);
    const nextDate = Number.isFinite(start) ? new Date(start) : undefined;
    return html`<section>
      <h3>
        ${t("programs")}
        <span>${nextDate ? t("next", { when: this._when(nextDate) }) : t("no_program")}</span>
      </h3>
      ${slots ? this._renderWeek(slots, nextDate) : nothing}
      <div class="hint">
        ${slots?.some((slot) => slot.one_shot) ? html`¹ ${t("once")} · ` : nothing}${t("programs_hint")}
      </div>
    </section>`;
  }

  private _renderWeek(slots: ProgramSlot[], next: Date | undefined): TemplateResult {
    const lang = this.hass!.locale?.language ?? this.hass!.language;
    const format = new Intl.DateTimeFormat(lang, { weekday: "short" });
    const today = (new Date(this._now).getDay() + 6) % 7;
    const nextDay = next ? (next.getDay() + 6) % 7 : -1;
    const nextTime = next ? `${pad(next.getHours())}:${pad(next.getMinutes())}` : "";
    return html`<div class="week">
      ${[0, 1, 2, 3, 4, 5, 6].map((day) => {
        // 1 January 2024 was a Monday.
        const label = format.format(new Date(2024, 0, 1 + day)).replace(".", "");
        const times = slots.filter((slot) => slot.weekday === day);
        return html`<div class="day ${day === today ? "today" : ""}">
          <span class="label">${label}</span>
          ${times.length
            ? times.map(
                (slot) =>
                  html`<span
                    class="time ${slot.one_shot ? "once" : ""} ${day === nextDay && slot.time === nextTime ? "next" : ""}"
                    >${slot.time}</span
                  >`,
              )
            : html`<span class="none">–</span>`}
        </div>`;
      })}
    </div>`;
  }

  private _when(date: Date): string {
    const t = this._t;
    const lang = this.hass!.locale?.language ?? this.hass!.language;
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    const days = Math.round((startOfDay(date) - startOfDay(new Date(this._now))) / 86_400_000);
    if (days === 0) return `${t("today")} ${time}`;
    if (days === 1) return `${t("tomorrow")} ${time}`;
    return `${date.toLocaleDateString(lang, { weekday: "long" })} ${time}`;
  }

  private _renderMaintenance(phase: Phase): TemplateResult | typeof nothing {
    const t = this._t;
    const since = Number(this._state("cycles_since_descaling")?.state);
    const total = Number(this._state("total_cycles")?.state);
    const due = this._state("descaling")?.state === "on";
    if (!Number.isFinite(since) && !Number.isFinite(total)) return nothing;
    const offline = phase === "unavailable";
    return html`<section>
      <h3>
        ${t("maintenance")}
        ${due ? html`<span class="warn">${t("descaling_due")}</span>` : nothing}
      </h3>
      ${Number.isFinite(since)
        ? html`<div class="meter ${due ? "due" : ""}">
              <div style="width:${Math.min(100, (since / DESCALING_AFTER) * 100)}%"></div>
            </div>
            <div class="row">
              <span>${t("since_descaling", { n: since, max: DESCALING_AFTER })}</span>
              ${Number.isFinite(total) ? html`<span class="hint">${t("total", { n: total })}</span>` : nothing}
            </div>`
        : nothing}
      ${this._ask === "reset"
        ? html`<div class="confirm" role="alertdialog">
            ${t("reset_confirm")}
            <div class="actions">
              <button class="primary" ?disabled=${this._busy} @click=${() => this._press("reset_descaling", t("reset_done"))}>
                ${t("reset")}
              </button>
              <button @click=${() => (this._ask = undefined)}>${t("cancel")}</button>
            </div>
          </div>`
        : html`<div class="actions">
            ${this._entities.reset_descaling
              ? html`<button class="small" ?disabled=${this._busy || offline} @click=${() => (this._ask = "reset")}>
                  ${t("reset_descaling")}
                </button>`
              : nothing}
            ${this._entities.sync_clock
              ? html`<button
                  class="small"
                  ?disabled=${this._busy || offline}
                  @click=${() => this._press("sync_clock", t("clock_set"))}
                >
                  ${t("set_clock")}
                </button>`
              : nothing}
            ${this._feedback?.ok ? html`<span class="hint">✓ ${this._feedback.text}</span>` : nothing}
          </div>`}
    </section>`;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

declare global {
  interface HTMLElementTagNameMap {
    "tefal-reveil-cafe-card": ReveilCafeCard;
  }
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean; documentationURL?: string }[];
  }
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "tefal-reveil-cafe-card",
  name: "Tefal Réveil Café",
  // Registered on load, before hass: the page's language (set by Home Assistant), else the browser's.
  description: localizer(document.documentElement.lang || navigator.language)("card_description"),
  preview: true,
  documentationURL: "https://github.com/Aarklendoia/ha-tefal-reveil-cafe-card",
});
