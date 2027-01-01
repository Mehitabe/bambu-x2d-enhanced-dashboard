# X2D Enhanced Dashboard

[Polski](README_PL.md) · **English**

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/mehitabe)

If you enjoy X2D Enhanced Dashboard, you can support its continued development with a coffee. Thank you! ♡

An independent visual Lovelace card for Home Assistant, designed for the Bambu Lab X2D. It combines an original printer illustration, an LCD-inspired progress display, chamber light and optional plug controls, temperature readouts and an optional translucent print-energy panel.

**Version 1.0.0 – stable.** Available in the [default HACS / Marketplace catalog](https://github.com/hacs/default/pull/17885). Search for **X2D Enhanced Dashboard** directly in Home Assistant; no custom repository is required. This is not a printer integration: it consumes entities exposed by your existing Home Assistant integration and energy meter. It is not affiliated with Bambu Lab.

<!-- ha-marketplace:exclude-start -->
[![Open X2D Enhanced Dashboard in Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Mehitabe&repository=bambu-x2d-enhanced-dashboard&category=plugin)
<!-- ha-marketplace:exclude-end -->

## Dashboard in Home Assistant

![X2D Enhanced Dashboard with English labels, including print display, light and power controls, temperatures, fans and electricity cost panel](docs/screenshots/ha-dashboard-en.webp)

*English-localized illustration based on a real screenshot of v0.1.9 running in Home Assistant during an active print. Set `language: en` for English interface labels. The original, unedited live capture is shown in the [Polish README](README_PL.md). The print-energy measurement is active and the cost is updating in real time in Home Assistant.*

[View the bundled original printer illustration](assets/printer.webp).

## Features

- Print progress, remaining time and estimated finish, updated from HA entities.
- One or two nozzle temperatures, bed and chamber temperatures, several optional fan readouts, current stage and optional model preview.
- Chamber light toggle and optional physical power switch (confirmation before switching off).
- Optional power, energy and electricity cost per job, with stored previous job totals.
- Click or hold sensor readouts to open Home Assistant's more-info/history dialog; change the price by clicking its row.
- Polish and English labels; automatic or manually selected currency; no additional account or external network requests from the card; the optional model image is loaded from Home Assistant.
- Optional energy tracking blueprint and template sensors. No button-card or card-mod required.

## Requirements

- Home Assistant with a dashboard (Lovelace), and a connected X2D exposing the printer entities. A compatible source is the [Bambu Lab integration](https://github.com/greghesp/ha-bambulab); see its [entity reference](https://github.com/greghesp/ha-bambulab/blob/main/docs/entities.mdx).
- **For electricity cost tracking: use a dedicated smart plug with energy metering** (or an equivalent dedicated energy meter), integrated into Home Assistant. The plug must expose a cumulative energy sensor in **kWh** and a live power sensor in **W**. It must be rated for the printer's maximum electrical load. A plug that only switches on/off is not sufficient for calculating print energy.
- The smart plug is optional if you only want the printer-status card. Use `show_costs: false` for that setup. Add the plug's `switch.*` entity only if you want to control mains power from the card.
- The cost blueprint/package uses additional HA helpers and two template sensors, described below. No separate custom frontend dependencies are required.

## Installation through HACS / Marketplace (recommended)

<!-- ha-marketplace:exclude-start -->
1. Open HACS (called Marketplace in newer Home Assistant versions) and search for **X2D Enhanced Dashboard** in the default catalog, or [open the repository directly in your Home Assistant](https://my.home-assistant.io/redirect/hacs_repository/?owner=Mehitabe&repository=bambu-x2d-enhanced-dashboard&category=plugin).
2. Select the card and download the latest published release. Reload your browser after installation.

If the card does not appear yet, wait for the next catalog refresh. Alternatively, use **⋮ → Custom repositories** in HACS (or **Add from link** in Marketplace) with `https://github.com/Mehitabe/bambu-x2d-enhanced-dashboard` and category **Dashboard**. If you already installed it as a custom repository, keep your existing installation and configuration; there is no need to reinstall or add the resource again.
<!-- ha-marketplace:exclude-end -->

### Configure the card

1. The dashboard resource is usually registered automatically in storage-mode dashboards. If it is missing in HACS, add `/hacsfiles/bambu-x2d-enhanced-dashboard/bambu-x2d-enhanced-dashboard.js` as a JavaScript module under **Settings → Dashboards → Resources** (or your YAML-mode resource configuration). Do not register the manual version at the same time.
2. Add a manual dashboard card and paste [the basic YAML](examples/card-minimal.yaml) or [the full YAML](examples/card.yaml). Replace the example entity IDs with your own.
3. Future updates are available through HACS / Marketplace; reload the browser after updating. If the old layout remains, verify the resource version and remove any duplicate manual resource.

The HACS distribution includes the printer illustration inside the JavaScript bundle, so no additional artwork download is needed. HACS installs the frontend card only; the optional cost package and blueprint are configured separately, or you can reuse your existing helpers and automation.

### Manual installation (alternative)

1. Download the project files. Under Home Assistant's configuration directory, create `www/x2d-enhanced/`. Copy `x2d-enhanced-card.js` and the complete `assets/` directory into it (keep the relative path).
2. In HA, go to **Settings → Dashboards → Resources** (advanced mode may be necessary). Add a resource with URL `/local/x2d-enhanced/x2d-enhanced-card.js?v=1.0.0`, type **JavaScript module**. Refresh the browser.
3. Edit your dashboard, add a manual card and paste [examples/card-minimal.yaml](examples/card-minimal.yaml) for basic monitoring, or [examples/card.yaml](examples/card.yaml) for the full energy panel. Replace every `sensor.example_...`, `light.example_...`, and `switch.example_...` with your own entity IDs from Developer Tools → States. Delete optional lines for absent capabilities.
4. Save the card. Start with a card occupying one full dashboard section width. For mobile, a narrow section may make labels smaller. The card does not change your existing printer dashboard.

### Entity mapping

Use the entity IDs from your own Home Assistant instance (Developer Tools → States). Names, IDs, translations and available sensors vary with the printer model and integration version. The labels below identify the data to look for; they are not fixed entity IDs.

#### Printer integration

| Card key | Entity to select | Domain / value |
|---|---|---|
| `progress` | Print progress | `sensor.*`, % |
| `remaining` | Remaining time | `sensor.*`, min (also s, h, d) |
| `end_time` | End time | `sensor.*`, timestamp or HH:MM |
| `status` | Current stage (not the general print status) | `sensor.*`, raw enum such as `printing` or `idle` |
| `nozzle` | Nozzle temperature (active or left/right) | `sensor.*`, °C or °F |
| `nozzle2` | Second nozzle temperature, optional | `sensor.*`, °C or °F |
| `bed` | Bed temperature | `sensor.*`, °C or °F |
| `chamber` | Chamber temperature | `sensor.*`, °C or °F |
| `fan_part` (or legacy `fan`) | Part cooling fan speed, optional | `sensor.*`, % or `fan.*` |
| `fan_left` / `fan_right` | Left / right auxiliary fan speed | `sensor.*`, % or `fan.*` |
| `fan_exhaust` / `fan_hotend` | Exhaust / hotend cooling fan speed | `sensor.*`, % or `fan.*` |
| `model` | Cover Image (model preview), optional | `image.*` with `entity_picture` |
| `job_name` | Task Name, optional | `sensor.*` |
| `door` | Enclosure door, optional | `binary_sensor.*`, on=open |
| `light` | Chamber light, optional | `light.*` or `switch.*` |
| — (blueprint only) | Task name | `sensor.*`, job title for the logbook |

#### Smart plug / energy meter (optional)

| Card key | Entity to select | Domain / value |
|---|---|---|
| `power_switch` | Smart plug switch | `switch.*`, on/off; physical mains cut |
| `power` | Current consumption | `sensor.*`, W |
| — (blueprint and templates) | Cumulative energy consumption | `sensor.*`, kWh; must be a running total, not instantaneous power |

#### Cost tracking helpers and sensors (optional)

These examples are created by the included package. You can reuse equivalent existing entities instead.

| Card key | Example entity ID | Purpose |
|---|---|---|
| `measurement` | `input_boolean.x2d_pomiar` | Measurement active |
| `current_cost` | `sensor.x2d_current_print_cost` | Current print cost |
| `current_energy` | `sensor.x2d_current_print_energy` | Current print energy (kWh) |
| `last_cost` | `input_number.x2d_last_cost` | Saved last print cost |
| `last_energy` | `input_number.x2d_last_energy` | Saved last print energy (kWh) |
| `price` | `input_number.x2d_energy_price` | Energy price per kWh |
| — (blueprint and templates) | `input_number.x2d_energy_start` | Energy meter reading when measurement begins |

### Card icon guide

| Icon (Material Design Icons) | Meaning / action |
|---|---|
| `mdi:power` | Toggle the smart plug. Confirmation before switching off. |
| `mdi:lightbulb-outline` | Toggle the chamber light. |
| `mdi:printer-3d-nozzle-heat` | Nozzle temperature. |
| `mdi:heating-coil` | Bed temperature. |
| `mdi:thermometer` | Chamber temperature. |
| `mdi:fan` | Configured fan speed (%); rotates while running. |
| `mdi:lightning-bolt` | Instantaneous power draw (W). |
| `mdi:cash` | Current print cost. |
| `mdi:chart-line` | Current print energy (kWh). |
| `mdi:wallet-outline` | Last print cost. |
| `mdi:pencil-outline` | Open the energy-price helper for editing. |

Click or hold a sensor readout to see its HA more-info dialog; the available history depends on Recorder. The power and light icons illuminate when the corresponding entity is on.

Set `language: pl`, `en` or `auto`. Set `show_costs: false` to remove the cost panel. The compact layout places temperature values and fan icons directly over the printer illustration. Temperature glows indicate warm components; the door icon is read-only. Set `show_job_name: true` to display the job name beneath the stage (the model tooltip otherwise shows the name), or `show_name: true` to display the printer name. The optional model preview uses the mapped Home Assistant image entity, which may retain the last print image. It is not a live camera stream; it requires the integration to provide a cover image. Custom art can be specified with `image: /local/your-printer.webp`; overlay coordinates are tuned for the bundled illustration.

### Currency and local tariffs

The card defaults to `currency: auto` (or omit the setting). It uses the currency in the price-per-kWh helper (e.g. `EUR/kWh` or `zł/kWh`), then the cost entity units, then your Home Assistant currency in **Settings → System → Home information → Region**. No currency is assumed if none is available. To override it, add one of the following options at the top level of the card YAML:

```yaml
currency: EUR
# currency_display: symbol  # Optional: display € rather than EUR
```

Other examples include `USD`, `GBP`, `CAD`, `AUD`, `CHF`, `JPY`, `INR`, `BRL`, `VND`, and `KWD`. Standard currency codes avoid ambiguity between different dollars. Polish PLN remains `zł` in Polish mode. Currency amounts use the currency's normal number of decimal places; the per-kWh rate retains at least two and up to three (or the currency's higher precision). Automatic language mode also follows Home Assistant's language for monetary number formatting. Long cost values are reduced in font size to fit the panel.

**The card does not convert currencies.** Enter the real local tariff in currency units per kWh, not cents/pence per kWh (e.g. 0.25 USD/kWh, not 25 cents/kWh). Keep the price and both cost entities in the same currency. An incompatible unit shows a currency warning and hides conflicting amounts rather than relabelling them. If changing the actual currency of an existing installation, also update the tariff, units and stored last-print cost; historical values are not converted. Existing `currency: PLN` configurations continue to work.

### Optional: electricity cost tracking

Connect the printer to the dedicated metering smart plug described in Requirements. The calculation is **(current cumulative kWh − starting cumulative kWh) × price per kWh**. Any other loads sharing the meter are included in the cost. The package is for a **single printer**. If you already have helpers and template sensors, reuse them and skip the package.

1. Copy [packages/x2d_costs.yaml](packages/x2d_costs.yaml) into your HA `packages/` directory. Replace **every** occurrence of `sensor.example_total_energy` with the actual kWh meter. The package is currency-neutral by default and the card uses Home Assistant’s currency. If you want units in helper dialogs/history, uncomment the three currency-unit examples and replace EUR with your local ISO currency (including /kWh for the tariff). Keep all units consistent. The expanded numeric helper ranges accommodate larger local denominations, with 0.001 precision in the example package. If packages are not enabled, add (or merge with your existing `homeassistant:` section):
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
   Check configuration, then restart HA. Verify the actual entity IDs; adjust the templates and card if HA generated different IDs.
2. In Helpers, set the price per kWh to your real tariff in the selected currency. Leave `input_boolean.x2d_pomiar` off until the next complete print. Do not initialize the baseline to zero while measuring an active print.
3. Copy [blueprints/print_cost.yaml](blueprints/print_cost.yaml) to `config/blueprints/automation/x2d/print_cost.yaml`. Reload automations or restart HA. Create an automation from **X2D Enhanced - electricity cost per print** and select the stage entity, cumulative energy sensor, job-name sensor, and five relevant helpers. Run only one cost automation per printer.
4. Use the full card YAML and verify the cost entities. The energy and cost sensors reset after a completed measurement; the last-print helpers retain the result. History is collected by Home Assistant Recorder only from the moment you create the entities.

### Important limitations

- The blueprint starts at the first recognized preparation/printing stage and finishes after 10 seconds of `idle`; this includes a short idle period. It may also count manual heating, calibration and canceled prints. If the printer becomes unavailable, measurement stays active until idle returns; a long outage can therefore affect the result. Changes to stage names, integration behavior, missed transitions or counter resets may require adjustments. A decrease in the meter at finish is logged rather than billed.
- This is an electricity-only estimate. No filament cost, power or network control beyond mapped HA entities, AMS display or live camera in this release. Those can be added independently.
- The power switch has an off confirmation, but cannot guarantee that cutting power is safe. Do not cut mains power during printing, cooling or maintenance.
- The printer artwork is an original stylized illustration generated with a photograph provided by the project owner as physical reference; it is not an official product render. No original dashboard code or image assets are bundled.
- Testing: HACS installation and the temperature, fan, model preview and cost panel display have been confirmed in the project owner's Home Assistant. Full-job energy measurement accuracy and individual control actions still require separate testing; source and bundle pass local unit tests.

## Development

After editing the card or artwork, run `node scripts/build.mjs` to regenerate the HACS bundle. Run `node tests/unit.mjs` and `node tests/unit.mjs --bundle` to test both versions.

Serve the repository with `python3 -m http.server 8765` and open `http://localhost:8765/tests/demo.html` for the dummy-data preview. For optional browser smoke tests, install Playwright and its Chromium browser, then execute `node tests/smoke.cjs` while the server is running. The demonstration does not access a real printer.

## License

MIT for original code and documentation. See [LICENSE](LICENSE) and [artwork notes](assets/README.md).
