# Tefal Réveil Café Card

A Lovelace card for the Tefal Réveil Café coffee maker, driven by the [Tefal Réveil Café integration](https://github.com/Aarklendoia/ha-tefal-reveil-cafe). An independent project, not affiliated with Tefal or Groupe SEB.

<p>
  <img src="docs/screenshot-light.png" alt="The card in a light theme, in French" width="420" />
  <img src="docs/screenshot-dark.png" alt="The card in a dark theme, in English" width="420" />
</p>

- The jug shows what the machine is doing: dripping while brewing, steaming while keeping warm.
- **Start the coffee** asks first whether the water, the coffee and the jug are ready, because the machine does not check them. **Stop** does not ask.
- The time before the machine turns itself off counts down between two readings.
- The week of programmes, with the next coffee highlighted and the ones that run only once marked ¹. They are set on the machine; the card only shows them.
- Uses since descaling, out of 40, with **Descaled** to reset the counter (after a confirmation) and **Set clock**.

The card speaks French and English, following Home Assistant's language.

## Requirements

The [Tefal Réveil Café integration](https://github.com/Aarklendoia/ha-tefal-reveil-cafe). The week of programmes needs version 0.3 or later; with 0.2, the card shows only the next coffee.

## Installation

### HACS (custom repository)

1. In HACS, open the menu, **Custom repositories**, add `https://github.com/Aarklendoia/ha-tefal-reveil-cafe-card` as a **Dashboard**.
2. Install **Tefal Réveil Café Card**, then reload the browser.

### Manual

1. Download `tefal-reveil-cafe-card.js` from the [latest release](https://github.com/Aarklendoia/ha-tefal-reveil-cafe-card/releases/latest) into `config/www/`.
2. In **Settings > Dashboards > Resources**, add `/local/tefal-reveil-cafe-card.js` as a JavaScript module.

## Configuration

Add the card from the dashboard editor, or in YAML:

```yaml
type: custom:tefal-reveil-cafe-card
```

The card finds the coffee maker's entities by itself, even if they were renamed.

| Option             | Default                   | Description                                          |
| ------------------ | ------------------------- | ---------------------------------------------------- |
| `device`           | the first coffee maker    | Device ID, when there is more than one coffee maker  |
| `name`             | the device's name         | Title of the card                                    |
| `show_programs`    | `true`                    | Show the week of programmes                          |
| `show_maintenance` | `true`                    | Show descaling, the use counters and their buttons   |

## Development

```bash
npm ci
npm run watch
python3 -m http.server 8765   # then http://localhost:8765/dev/index.html (#dark, #en, #ask)
```

`dev/mock.js` simulates one coffee maker per phase, plus a missing one, and logs the service calls below the cards.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): release-please derives the version, the changelog and the release from them, and the workflow attaches `tefal-reveil-cafe-card.js` to the release.
