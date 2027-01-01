# X2D Enhanced Dashboard

[Polski](README_PL.md) · **English**

An independent visual Lovelace card for Home Assistant, designed for the Bambu Lab X2D. It combines an original printer illustration, an LCD-inspired progress display, chamber light and optional plug controls, temperature readouts and an optional translucent print-energy panel.

**Version 0.1.1 – preview.** Manual installation; not a HACS release. This is not a printer integration: it consumes entities exposed by your existing Home Assistant integration and energy meter. It is not affiliated with Bambu Lab.

![Original printer artwork](assets/printer.webp)

## Features

- Print progress, remaining time and estimated finish, updated from HA entities.
- One or two nozzle temperatures, bed and chamber temperatures, optional fan and current stage.
- Chamber light toggle and optional physical power switch (confirmation before switching off).
- Optional power, energy and electricity cost per job, with stored previous job totals.
- Click or hold sensor readouts to open Home Assistant's more-info/history dialog; change the price by clicking its row.
- Polish and English labels; configurable currency; no account or network requests from the card.
- Optional energy tracking blueprint and template sensors. No button-card or card-mod required.

## Installation

1. Download the project files. Under Home Assistant's configuration directory, create `www/x2d-enhanced/`. Copy `x2d-enhanced-card.js` and the complete `assets/` directory into it (keep the relative path).
2. In HA, go to **Settings → Dashboards → Resources** (advanced mode may be necessary). Add a resource with URL `/local/x2d-enhanced/x2d-enhanced-card.js?v=0.1.1`, type **JavaScript module**. Refresh the browser.
3. Edit your dashboard, add a manual card and paste [examples/card-minimal.yaml](examples/card-minimal.yaml) for basic monitoring, or [examples/card.yaml](examples/card.yaml) for the full energy panel. Replace every `sensor.example_...`, `light.example_...`, and `switch.example_...` with your own entity IDs from Developer Tools → States. Delete optional lines for absent capabilities.
4. Save the card. Start with a card occupying one full dashboard section width. For mobile, a narrow section may make labels smaller. The card does not change your existing printer dashboard.

### Entity mapping

| Key | Entity / expected units |
|---|---|
| progress | Print progress (%) |
| remaining | Remaining time (min by default; s, h, d supported) |
| end_time | Finish timestamp or HH:MM |
| status | Raw printer current-stage enum |
| nozzle / nozzle2 | Nozzle temperature (°C or °F), second optional |
| bed / chamber | Bed / chamber temperature |
| fan | Optional fan speed (%) |
| light | Optional chamber light, `light.*` or `switch.*` |
| power_switch | Optional smart plug, `switch.*`; **physical mains cut**, not a pause control |
| power | Live power meter (W, or configured entity unit) |
| measurement | Measurement-active helper, `input_boolean.*` |
| current_cost / current_energy | Current print cost / kWh template sensors |
| last_cost / last_energy | Saved last print cost / kWh number helpers |
| price | Price per kWh number helper (click to edit) |

Set `language: pl`, `en` or `auto`. Set `currency: PLN`, `EUR`, etc.; the price/helper units must match the currency selected. Set `show_costs: false` to remove the cost panel. Custom art can be specified with `image: /local/your-printer.webp`; overlay coordinates are tuned for the bundled illustration.

### Optional: electricity cost tracking

Requires a cumulative energy meter in **kWh** and a power meter from a dedicated socket; any loads sharing that meter are included in the cost. The package is for a **single printer**. If you already have helpers and template sensors, reuse them and skip the package.

1. Copy [packages/x2d_costs.yaml](packages/x2d_costs.yaml) into your HA `packages/` directory. Replace **every** occurrence of `sensor.example_total_energy` with the actual kWh meter. Use the same currency in the helper and sensor units. If packages are not enabled, add (or merge with your existing `homeassistant:` section):
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
   Check configuration, then restart HA. Verify the actual entity IDs; adjust the templates and card if HA generated different IDs.
2. In Helpers, set the price per kWh to your real tariff. Leave `input_boolean.x2d_pomiar` off until the next complete print. Do not initialize the baseline to zero while measuring an active print.
3. Copy [blueprints/print_cost.yaml](blueprints/print_cost.yaml) to `config/blueprints/automation/x2d/print_cost.yaml`. Reload automations or restart HA. Create an automation from **X2D Enhanced - electricity cost per print** and select the stage entity, cumulative energy sensor, job-name sensor, and five relevant helpers. Run only one cost automation per printer.
4. Use the full card YAML and verify the cost entities. The energy and cost sensors reset after a completed measurement; the last-print helpers retain the result. History is collected by Home Assistant Recorder only from the moment you create the entities.

### Important limitations

- The blueprint starts at the first recognized preparation/printing stage and finishes after 10 seconds of `idle`; this includes a short idle period. It may also count manual heating, calibration and canceled prints. If the printer becomes unavailable, measurement stays active until idle returns; a long outage can therefore affect the result. Changes to stage names, integration behavior, missed transitions or counter resets may require adjustments. A decrease in the meter at finish is logged rather than billed.
- This is an electricity-only estimate. No filament cost, power or network control beyond mapped HA entities, AMS display, camera or 3D model thumbnail in this preview. Those can be added independently.
- The power switch has an off confirmation, but cannot guarantee that cutting power is safe. Do not cut mains power during printing, cooling or maintenance.
- The printer artwork is an original stylized illustration generated with a photograph provided by the project owner as physical reference; it is not an official product render. No original dashboard code or image assets are bundled.
- Preview status: requires testing against real Home Assistant and the X2D integration. The YAML is parsed and JS syntax checked locally; a live HA test is not a claim of this release.

## Development

Serve the repository with `python3 -m http.server 8765` and open `http://localhost:8765/tests/demo.html` for the dummy-data preview. For optional browser smoke tests, install Playwright and its Chromium browser, then execute `node tests/smoke.cjs` while the server is running. The demonstration does not access a real printer.

## License

MIT for original code and documentation. See [LICENSE](LICENSE) and [artwork notes](assets/README.md).
