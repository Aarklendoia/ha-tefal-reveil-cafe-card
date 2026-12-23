// Simulated coffee makers, one per phase. #dark for the dark theme, #en for English.
customElements.define("ha-card", class extends HTMLElement {});

const ago = (s) => new Date(Date.now() - s * 1000).toISOString();
const PLATFORM = "tefal_reveil_cafe";
const MACHINES = {
  brewing: { phase: "brewing", coffee: "on", auto_off: 38, since: 12 },
  keep_warm: { phase: "keep_warm", coffee: "on", auto_off: 9, since: 27 },
  standby: { phase: "standby", coffee: "off", auto_off: 0, since: 42 },
  pairing: { phase: "pairing", coffee: "off", auto_off: 0, since: 3 },
  unavailable: { phase: "unavailable", coffee: "unavailable", auto_off: "unavailable", since: "unavailable" },
};
const PROGRAMS = [
  { weekday: 0, time: "06:45", one_shot: false },
  { weekday: 1, time: "06:45", one_shot: false },
  { weekday: 2, time: "06:45", one_shot: false },
  { weekday: 3, time: "06:45", one_shot: false },
  { weekday: 4, time: "06:30", one_shot: false },
  { weekday: 5, time: "08:30", one_shot: true },
  { weekday: 5, time: "14:00", one_shot: false },
];
function nextStart() {
  const now = new Date();
  let best;
  for (const p of PROGRAMS) {
    const [h, m] = p.time.split(":").map(Number);
    const d = new Date(now);
    d.setDate(d.getDate() + ((p.weekday - ((now.getDay() + 6) % 7) + 7) % 7));
    d.setHours(h, m, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 7);
    if (!best || d < best) best = d;
  }
  return best.toISOString();
}

const states = {};
const entities = {};
const devices = {};
const add = (device, domain, key, state, attributes = {}) => {
  const entity_id = `${domain}.${device}_${key}`;
  states[entity_id] = { entity_id, state: String(state), attributes, last_changed: ago(20), last_updated: ago(20) };
  entities[entity_id] = { entity_id, device_id: device, platform: PLATFORM, translation_key: key };
};
for (const [id, m] of Object.entries(MACHINES)) {
  devices[id] = { id, name: location.hash.includes("one") ? "Réveil Café" : `Réveil Café (${id})` };
  add(id, "switch", "coffee", m.coffee);
  add(id, "sensor", "phase", m.phase);
  add(id, "sensor", "auto_off", m.auto_off, { unit_of_measurement: "min" });
  add(id, "sensor", "next_program", m.phase === "unavailable" ? "unavailable" : id === "pairing" ? "unknown" : nextStart(), id === "pairing" ? { programs: [] } : { programs: PROGRAMS });
  add(id, "binary_sensor", "descaling", m.since === "unavailable" ? "unavailable" : m.since > 40 ? "on" : "off");
  add(id, "sensor", "cycles_since_descaling", m.since);
  add(id, "sensor", "total_cycles", m.since === "unavailable" ? "unavailable" : 300 + m.since);
  add(id, "button", "sync_clock", "unknown");
  add(id, "button", "reset_descaling", "unknown");
}

const log = (line) => (document.getElementById("log").textContent += line + "\n");
const cards = [];
const lang = location.hash.includes("en") ? "en" : "fr";
const hass = () => ({
  states: { ...states }, entities, devices, language: lang, locale: { language: lang },
  async callService(domain, service, data) {
    log(`${domain}.${service} ${JSON.stringify(data)}`);
    await new Promise((r) => setTimeout(r, 300));
    const id = data.entity_id;
    const device = entities[id].device_id;
    const set = (key, value) => { const e = Object.keys(states).find((k) => entities[k].device_id === device && entities[k].translation_key === key); states[e] = { ...states[e], state: String(value), last_changed: new Date().toISOString() }; };
    if (domain === "switch") { const on = service === "turn_on"; set("coffee", on ? "on" : "off"); set("phase", on ? "brewing" : "standby"); set("auto_off", on ? 40 : 0); }
    if (id.endsWith("reset_descaling")) { set("cycles_since_descaling", 0); set("descaling", "off"); }
    const h = hass(); cards.forEach((c) => (c.hass = h));
  },
});

await import("../dist/tefal-reveil-cafe-card.js");
if (location.hash.includes("dark")) document.body.classList.add("dark");
const grid = document.getElementById("grid");
// #one: the machine keeping warm alone, for the README screenshots.
const shown = location.hash.includes("one") ? ["keep_warm"] : [...Object.keys(MACHINES), "missing"];
for (const device of shown) {
  const el = document.createElement("tefal-reveil-cafe-card");
  el.setConfig({ type: "custom:tefal-reveil-cafe-card", device });
  el.hass = hass();
  grid.appendChild(el);
  cards.push(el);
}
window.cards = cards;
// #ask: the start confirmation on the machine in standby.
if (location.hash.includes("ask") && cards[2]) cards[2]._ask = "start";
