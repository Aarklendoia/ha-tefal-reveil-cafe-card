import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, ReveilCafeCardConfig } from "./types";
import { DOMAIN } from "./machine";
import { localizer, type LocalizeKey } from "./localize";

const SCHEMA = [
  { name: "device", selector: { device: { integration: DOMAIN } } },
  { name: "name", selector: { text: {} } },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "show_programs", selector: { boolean: {} } },
      { name: "show_maintenance", selector: { boolean: {} } },
    ],
  },
];

const LABELS: Record<string, LocalizeKey> = {
  device: "config_device",
  name: "config_name",
  show_programs: "config_programs",
  show_maintenance: "config_maintenance",
};

@customElement("tefal-reveil-cafe-card-editor")
export class ReveilCafeCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: ReveilCafeCardConfig;

  setConfig(config: ReveilCafeCardConfig): void {
    this._config = config;
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const t = localizer(this.hass.locale?.language ?? this.hass.language);
    const data = {
      ...this._config,
      show_programs: this._config.show_programs !== false,
      show_maintenance: this._config.show_maintenance !== false,
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${SCHEMA}
      .computeLabel=${(item: { name: string }) => (LABELS[item.name] ? t(LABELS[item.name]) : item.name)}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  private _changed(event: CustomEvent): void {
    const config: Record<string, unknown> = { ...event.detail.value };
    // Only what differs from the defaults is written to the card's YAML.
    for (const key of ["show_programs", "show_maintenance"]) if (config[key] !== false) delete config[key];
    for (const key of ["device", "name"]) if (!config[key]) delete config[key];
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tefal-reveil-cafe-card-editor": ReveilCafeCardEditor;
  }
}
