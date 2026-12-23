import type { HomeAssistant, MachineEntities, ProgramSlot } from "./types";

export const DOMAIN = "tefal_reveil_cafe";
/** Uses between two descalings, as in the original app and the integration. */
export const DESCALING_AFTER = 40;

const KEYS: (keyof MachineEntities)[] = [
  "coffee",
  "phase",
  "auto_off",
  "next_program",
  "descaling",
  "cycles_since_descaling",
  "total_cycles",
  "sync_clock",
  "reset_descaling",
];

/** Coffee makers of the integration, in the order Home Assistant lists them. */
export function machineDevices(hass: HomeAssistant): string[] {
  const ids = new Set<string>();
  for (const entry of Object.values(hass.entities ?? {})) {
    if (entry.platform === DOMAIN && entry.device_id) ids.add(entry.device_id);
  }
  return [...ids];
}

/** Finds a device's entities by their translation key, whatever they were renamed to. */
export function machineEntities(hass: HomeAssistant, device: string | undefined): MachineEntities {
  const found: MachineEntities = {};
  const target = device ?? machineDevices(hass)[0];
  if (!target) return found;
  for (const entry of Object.values(hass.entities ?? {})) {
    if (entry.platform !== DOMAIN || entry.device_id !== target) continue;
    const key = entry.translation_key as keyof MachineEntities | undefined;
    if (key && KEYS.includes(key)) found[key] = entry.entity_id;
  }
  return found;
}

export function deviceName(hass: HomeAssistant, device: string | undefined): string | undefined {
  const target = device ?? machineDevices(hass)[0];
  const entry = target ? hass.devices?.[target] : undefined;
  return entry?.name_by_user || entry?.name || undefined;
}

const SECONDS: Record<string, number> = { s: 1, min: 60, h: 3600, d: 86400 };

/** Seconds before the machine turns itself off, counted down from the last reading. */
export function autoOffSeconds(hass: HomeAssistant, entity: string | undefined, now: number): number | undefined {
  const state = entity ? hass.states[entity] : undefined;
  const value = Number(state?.state);
  if (!state || !Number.isFinite(value)) return undefined;
  const unit = SECONDS[state.attributes.unit_of_measurement ?? "s"] ?? 1;
  const elapsed = (now - Date.parse(state.last_changed)) / 1000;
  return Math.max(0, value * unit - (value > 0 ? Math.max(0, elapsed) : 0));
}

/** Programmed starts from the next coffee sensor; undefined if the integration does not list them. */
export function programs(hass: HomeAssistant, entity: string | undefined): ProgramSlot[] | undefined {
  const list = entity ? hass.states[entity]?.attributes.programs : undefined;
  if (!Array.isArray(list)) return undefined;
  return list.filter(
    (slot): slot is ProgramSlot =>
      Number.isInteger(slot?.weekday) && slot.weekday >= 0 && slot.weekday < 7 && /^\d\d:\d\d$/.test(slot.time),
  );
}
