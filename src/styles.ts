import { css } from "lit";

/** Colours of the integration's icon, so the card and the icon read as one. */
export const styles = css`
  :host {
    --rc-blue: #2163c9;
    --rc-orange: #f2a900;
    --rc-red: #d62828;
    --rc-grey: #cdd2da;
    --rc-glass: #dcebfa;
    --rc-coffee: #4a3426;
  }
  ha-card {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .name {
    font-size: 1.15em;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hero {
    display: grid;
    grid-template-columns: 112px 1fr;
    gap: 16px;
    align-items: center;
  }
  .status {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .status .big {
    font-size: 1.5em;
    font-weight: 500;
    line-height: 1.2;
  }
  .status .sub {
    color: var(--secondary-text-color);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  button {
    font: inherit;
    border: none;
    border-radius: 999px;
    padding: 8px 18px;
    cursor: pointer;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    color: var(--primary-text-color);
  }
  button:hover:not(:disabled) {
    filter: brightness(1.08);
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  button.primary {
    background: var(--rc-orange);
    color: #1c1c1c;
    font-weight: 500;
  }
  button.danger {
    background: var(--rc-red);
    color: #fff;
    font-weight: 500;
  }
  button.small {
    padding: 4px 12px;
    font-size: 0.9em;
  }
  .confirm {
    border-left: 4px solid var(--rc-orange);
    background: color-mix(in srgb, var(--rc-orange) 10%, transparent);
    border-radius: 8px;
    padding: 10px 12px;
  }
  .confirm strong {
    display: block;
    margin-bottom: 2px;
  }
  .error {
    color: var(--error-color, var(--rc-red));
    font-size: 0.9em;
  }

  section {
    border-top: 1px solid var(--divider-color);
    padding-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  h3 {
    margin: 0;
    font-size: 0.95em;
    font-weight: 500;
    color: var(--secondary-text-color);
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  h3 span {
    font-weight: 400;
  }
  .week {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    text-align: center;
  }
  .day {
    border-radius: 8px;
    padding: 6px 2px;
    background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .day.today {
    outline: 1px solid var(--divider-color);
  }
  .day .label {
    font-size: 0.75em;
    color: var(--secondary-text-color);
    text-transform: capitalize;
  }
  .day .time {
    font-variant-numeric: tabular-nums;
    font-size: 0.9em;
  }
  .day .time.next {
    color: var(--rc-orange);
    font-weight: 600;
  }
  .day .time.once::after {
    content: " ¹";
    color: var(--secondary-text-color);
  }
  .day .none {
    color: var(--disabled-text-color, #9e9e9e);
  }
  .hint {
    font-size: 0.85em;
    color: var(--secondary-text-color);
  }

  .meter {
    height: 8px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    overflow: hidden;
  }
  .meter div {
    height: 100%;
    background: var(--rc-blue);
    border-radius: 4px;
  }
  .meter.due div {
    background: var(--rc-red);
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .warn {
    color: var(--rc-red);
    font-weight: 500;
  }

  /* The jug */
  .jug {
    width: 112px;
    height: auto;
    display: block;
  }
  /* The icon's slate in a light theme, a light grey in a dark one. */
  .jug {
    --rc-ink: color-mix(in srgb, var(--primary-text-color, #1c1c1c) 72%, var(--card-background-color, #fff));
  }
  .jug .head,
  .jug .lid,
  .jug .spout {
    fill: var(--rc-ink);
  }
  .jug .handle {
    fill: none;
    stroke: var(--rc-ink);
    stroke-width: 8;
    stroke-linecap: round;
  }
  .jug .glass {
    fill: var(--rc-glass);
  }
  .jug .coffee {
    fill: var(--rc-coffee);
    transition: y 1s ease;
  }
  .jug .plate {
    fill: var(--rc-grey);
  }
  .jug.brewing .plate { fill: var(--rc-orange); }
  .jug.keep_warm .plate { fill: var(--rc-red); }
  .jug.pairing .plate { fill: var(--rc-blue); }
  .jug.unavailable { opacity: 0.4; }
  .jug .drips,
  .jug .steam {
    display: none;
  }
  .jug .drips circle {
    fill: var(--rc-coffee);
  }
  .jug .steam path {
    fill: none;
    stroke: var(--secondary-text-color);
    stroke-width: 2.5;
    stroke-linecap: round;
    opacity: 0.6;
  }
  .jug.brewing .drips,
  .jug.keep_warm .steam {
    display: inline;
  }
  @media (prefers-reduced-motion: no-preference) {
    .jug.brewing .drips circle {
      animation: drip 1.2s linear infinite;
    }
    .jug.brewing .drips circle:nth-child(2) {
      animation-delay: 0.6s;
    }
    .jug.keep_warm .steam path {
      animation: steam 3s ease-in-out infinite;
    }
    .jug.keep_warm .steam path:nth-child(2) {
      animation-delay: 1s;
    }
    .jug.keep_warm .steam path:nth-child(3) {
      animation-delay: 2s;
    }
    .jug.pairing .plate {
      animation: pulse 1.6s ease-in-out infinite;
    }
  }
  @keyframes drip {
    from { transform: translateY(0); opacity: 1; }
    80% { opacity: 1; }
    to { transform: translateY(14px); opacity: 0; }
  }
  @keyframes steam {
    0%, 100% { opacity: 0; transform: translateY(4px); }
    50% { opacity: 0.6; transform: translateY(-2px); }
  }
  @keyframes pulse {
    50% { opacity: 0.35; }
  }
`;
