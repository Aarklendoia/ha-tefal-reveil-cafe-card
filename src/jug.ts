import { svg, type TemplateResult } from "lit";

export type Phase = "standby" | "brewing" | "keep_warm" | "pairing" | "unavailable";

/** Coffee level in the jug, out of the glass height. */
const LEVEL: Record<Phase, number> = { standby: 0, brewing: 0.55, keep_warm: 0.62, pairing: 0, unavailable: 0 };

const GLASS = "M34,44 H90 L95,108 Q95,116 87,116 H37 Q29,116 29,108 Z";
const TOP = 44;
const BOTTOM = 116;

/** The jug of the icon on its warming plate, drawn for the machine's phase. */
export function jug(phase: Phase): TemplateResult {
  const level = BOTTOM - (BOTTOM - TOP) * LEVEL[phase];
  return svg`
    <svg class="jug ${phase}" viewBox="0 0 124 140" role="img" aria-hidden="true">
      <defs><clipPath id="glass"><path d=${GLASS} /></clipPath></defs>
      <rect class="head" x="24" y="2" width="76" height="12" rx="5" />
      <g class="drips">
        <circle cx="62" cy="20" r="2.6" /><circle cx="62" cy="20" r="2.6" />
      </g>
      <g class="steam">
        <path d="M48,30 q-4,-4 0,-8 q4,-4 0,-8" />
        <path d="M62,32 q-4,-4 0,-8 q4,-4 0,-8" />
        <path d="M76,30 q-4,-4 0,-8 q4,-4 0,-8" />
      </g>
      <path class="glass" d=${GLASS} />
      <g clip-path="url(#glass)">
        <rect class="coffee" x="20" y=${level} width="90" height=${BOTTOM - level + 4} />
      </g>
      <rect class="lid" x="27" y="34" width="70" height="11" rx="4.5" />
      <path class="spout" d="M33,40 L21,48 Q18,51 23,51 L33,51 Z" />
      <path class="handle" d="M93,52 Q114,54 114,76 Q114,98 95,100" />
      <rect class="plate" x="14" y="122" width="96" height="10" rx="5" />
    </svg>
  `;
}
