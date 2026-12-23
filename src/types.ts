export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

/** Entry of the entity registry, as the frontend exposes it in hass.entities. */
export interface EntityRegistryEntry {
  entity_id: string;
  device_id?: string;
  platform?: string;
  translation_key?: string;
  hidden?: boolean;
}

export interface DeviceRegistryEntry {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities?: Record<string, EntityRegistryEntry>;
  devices?: Record<string, DeviceRegistryEntry>;
  language?: string;
  locale?: { language: string; time_format?: string };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
}

export interface ReveilCafeCardConfig {
  type: string;
  /** Device of the coffee maker; the first one found when left out. */
  device?: string;
  name?: string;
  show_programs?: boolean;
  show_maintenance?: boolean;
}

/** Entities of one coffee maker, by the integration's translation keys. */
export interface MachineEntities {
  coffee?: string;
  phase?: string;
  auto_off?: string;
  next_program?: string;
  descaling?: string;
  cycles_since_descaling?: string;
  total_cycles?: string;
  sync_clock?: string;
  reset_descaling?: string;
}

export interface ProgramSlot {
  weekday: number; // Monday is 0
  time: string; // HH:MM
  one_shot: boolean;
}
