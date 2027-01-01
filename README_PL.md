# X2D Enhanced Dashboard

**Polski** · [English](README.md)

[![Postaw mi kawę](https://img.shields.io/badge/Postaw%20mi%20kaw%C4%99-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/mehitabe)

Jeśli podoba Ci się X2D Enhanced Dashboard, możesz wesprzeć jego dalszy rozwój, stawiając mi kawę. Dziękuję! ♡

Niezależna karta Lovelace dla Home Assistanta, zaprojektowana dla drukarki Bambu Lab X2D. Łączy autorską wizualizację drukarki, ekranik LCD z postępem, sterowanie lampką i opcjonalnie gniazdkiem, temperatury oraz półprzezroczysty panel kosztów energii.

**Wersja 1.0.0 – stabilna.** Dostępna w [domyślnym katalogu HACS / Marketplace](https://github.com/hacs/default/pull/17885). Wyszukaj **X2D Enhanced Dashboard** bezpośrednio w Home Assistancie — nie trzeba dodawać repozytorium niestandardowego. Karta korzysta z encji już dostępnych w Home Assistancie; nie zastępuje integracji drukarki. Projekt nie jest powiązany z producentem.

<!-- ha-marketplace:exclude-start -->
[![Otwórz X2D Enhanced Dashboard w Home Assistancie](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Mehitabe&repository=bambu-x2d-enhanced-dashboard&category=plugin)
<!-- ha-marketplace:exclude-end -->

## Wygląd na dashboardzie Home Assistanta

![Dashboard autorki z ekranikiem postępu, przyciskami światła i zasilania, temperaturami, wentylatorami i panelem kosztów](docs/screenshots/ha-dashboard.webp)

*Rzeczywisty zrzut karty X2D Enhanced Dashboard v0.1.9, zainstalowanej z HACS i przetestowanej przez autorkę w Home Assistancie podczas aktywnego wydruku. Widoczne temperatury, wentylatory, podgląd modelu, ikony oświetlenia, zasilania i drzwi oraz panel kosztów korzystają z encji HA. Pomiar energii jest w trakcie, a koszt wydruku aktualizuje się na bieżąco.*

[Zobacz autorską ilustrację drukarki dołączoną do projektu](assets/printer.webp).

## Co oferuje?
- Procent wydruku, pozostały czas i przewidywane zakończenie.
- Temperatury jednej lub dwóch dysz, stołu i komory, opcjonalne wentylatory, bieżący etap i miniatura modelu.
- Przycisk światła oraz opcjonalny przycisk zasilania z potwierdzeniem wyłączenia.
- Półprzezroczysty panel aktualnej mocy i kosztów oraz zapamiętane wartości ostatniego wydruku.
- Kliknięcie lub długie przytrzymanie odczytu otwiera okno encji z historią; kliknięcie ceny umożliwia jej edycję.
- Etykiety PL/EN i konfigurowalna waluta. Nie wymaga `button-card` ani `card-mod`.

## Wymagania

- Home Assistant z dashboardem (Lovelace) oraz połączona drukarka X2D udostępniająca wymagane encje. Kompatybilnym źródłem danych jest [integracja Bambu Lab](https://github.com/greghesp/ha-bambulab) — zobacz [listę encji](https://github.com/greghesp/ha-bambulab/blob/main/docs/entities.mdx).
- **Do obliczania kosztów wydruku potrzebujesz inteligentnego gniazdka z pomiarem energii** (lub równoważnego dedykowanego licznika), zintegrowanego z Home Assistantem. Gniazdko musi udostępniać narastające zużycie w **kWh** oraz bieżącą moc w **W**. Dobierz je do maksymalnego poboru mocy drukarki. Zwykłe gniazdko ze zdalnym włączaniem i wyłączaniem, ale bez pomiaru energii, nie wystarczy do obliczania kosztów.
- Gniazdko nie jest wymagane, jeśli chcesz korzystać tylko z podglądu drukarki. Ustaw wtedy `show_costs: false`. Przełącznik `switch.*` gniazdka dodaj wyłącznie wtedy, gdy chcesz sterować zasilaniem z karty.
- Do pomiaru kosztów potrzebne są dodatkowe pomocniki i dwa sensory szablonowe z dołączonego pakietu. Nie trzeba instalować dodatkowych kart frontendowych.

## Instalacja przez HACS / Marketplace (zalecana)

<!-- ha-marketplace:exclude-start -->
1. Otwórz HACS (w nowszych wersjach Home Assistanta: Marketplace) i wyszukaj **X2D Enhanced Dashboard** w domyślnym katalogu lub [otwórz kartę bezpośrednio w swoim Home Assistancie](https://my.home-assistant.io/redirect/hacs_repository/?owner=Mehitabe&repository=bambu-x2d-enhanced-dashboard&category=plugin).
2. Wybierz kartę i pobierz najnowsze opublikowane wydanie. Po instalacji odśwież przeglądarkę.

Jeżeli karty jeszcze nie widać, poczekaj na następne odświeżenie katalogu. Alternatywnie możesz użyć opcji **⋮ → Niestandardowe repozytoria** w HACS (lub dodawania z linku w Marketplace), podając adres `https://github.com/Mehitabe/bambu-x2d-enhanced-dashboard` i kategorię **Dashboard**. Jeśli karta jest już zainstalowana jako repozytorium niestandardowe, pozostaw swoją instalację i konfigurację — nie trzeba reinstalować karty ani ponownie dodawać zasobu.
<!-- ha-marketplace:exclude-end -->

### Konfiguracja karty

1. Zasób karty zwykle zostaje zarejestrowany automatycznie w dashboardach zarządzanych z interfejsu. Jeśli brakuje go w HACS, dodaj `/hacsfiles/bambu-x2d-enhanced-dashboard/bambu-x2d-enhanced-dashboard.js` jako moduł JavaScript w **Ustawienia → Panele → Zasoby** (lub w konfiguracji zasobów w trybie YAML). Nie rejestruj jednocześnie wersji ręcznej.
2. Dodaj kartę ręczną do dashboardu i wklej [wersję podstawową](examples/card-minimal.yaml) albo [pełną konfigurację](examples/card.yaml). Podmień identyfikatory encji na własne.
3. Kolejne aktualizacje będą dostępne przez HACS / Marketplace; po aktualizacji odśwież przeglądarkę. Jeśli nadal widzisz stary układ, zweryfikuj wersję zasobu i usuń ewentualny zduplikowany zasób ręczny.

Grafika drukarki jest wbudowana w plik JavaScript instalowany przez HACS — nie trzeba kopiować osobnych obrazów. HACS instaluje samą kartę, a opcjonalny pakiet kosztów i blueprint konfigurujesz osobno. Można wykorzystać już istniejące pomocniki i automatyzację.

### Instalacja ręczna (alternatywa)

1. Pobierz pliki projektu i utwórz katalog `www/x2d-enhanced/` w katalogu konfiguracji HA. Skopiuj do niego `x2d-enhanced-card.js` oraz cały folder `assets/`.
2. **Ustawienia → Panele → Zasoby** (może być wymagany tryb zaawansowany). Dodaj adres `/local/x2d-enhanced/x2d-enhanced-card.js?v=1.0.0` jako **moduł JavaScript**. Odśwież przeglądarkę.
3. W edycji dashboardu dodaj kartę ręczną. Wklej [wersję podstawową](examples/card-minimal.yaml) albo [pełną konfigurację](examples/card.yaml). Zamień przykładowe identyfikatory encji na własne (Narzędzia deweloperskie → Stany). Usuń opcjonalne wiersze, jeśli drukarka nie udostępnia danej funkcji.
4. Zapisz kartę. Na początek użyj pełnej szerokości jednej sekcji dashboardu. Karta nie modyfikuje innych kart.

### Z jakich encji korzysta karta?

Identyfikatory sprawdzisz w **Narzędzia deweloperskie → Stany**. Nazwy i identyfikatory zależą od modelu, wersji integracji, języka HA oraz nazwy Twojego urządzenia. Poniżej podano funkcje encji, a nie sztywne identyfikatory.

#### Encje z integracji drukarki

| Pole w YAML | Szukana encja | Domena / wartość |
|---|---|---|
| `progress` | Postęp drukowania | `sensor.*`, % |
| `remaining` | Pozostały czas | `sensor.*`, min (także s, h, d) |
| `end_time` | Czas zakończenia | `sensor.*`, timestamp lub HH:MM |
| `status` | Aktualny stan/etap (Current stage, nie ogólny status wydruku) | `sensor.*`, np. `printing`, `idle` |
| `nozzle` | Temperatura dyszy (aktywnej lub lewej/prawej) | `sensor.*`, °C lub °F |
| `nozzle2` | Temperatura drugiej dyszy, opcjonalna | `sensor.*`, °C lub °F |
| `bed` | Temperatura stołu | `sensor.*`, °C lub °F |
| `chamber` | Temperatura komory | `sensor.*`, °C lub °F |
| `fan_part` (lub wcześniejsze `fan`) | Nawiew na model | `sensor.*`, % lub `fan.*` |
| `fan_left` / `fan_right` | Lewy / prawy wentylator dodatkowy | `sensor.*`, % lub `fan.*` |
| `fan_exhaust` / `fan_hotend` | Wyciąg / chłodzenie hotendu | `sensor.*`, % lub `fan.*` |
| `model` | Podgląd modelu (Cover Image), opcjonalny | `image.*` z atrybutem `entity_picture` |
| `job_name` | Nazwa zadania, opcjonalna | `sensor.*` |
| `door` | Drzwi obudowy, opcjonalne | `binary_sensor.*`, on=otwarte |
| `light` | Oświetlenie komory, opcjonalne | `light.*` lub `switch.*` |
| — (tylko automatyzacja) | Nazwa zadania | `sensor.*`, nazwa wydruku do dziennika |

#### Encje smart gniazdka / licznika (opcjonalne)

| Pole w YAML | Szukana encja | Domena / wartość |
|---|---|---|
| `power_switch` | Przełącznik gniazdka | `switch.*`, on/off; fizycznie odcina zasilanie |
| `power` | Aktualny pobór mocy | `sensor.*`, W |
| — (automatyzacja i szablony) | Całkowite zużycie energii | `sensor.*`, narastający licznik kWh, nie bieżąca moc |

#### Pomocniki i sensory kosztów (opcjonalne)

Poniższe przykładowe encje tworzy dołączony pakiet. Możesz również użyć własnych odpowiedników.

| Pole w YAML | Przykładowy identyfikator encji | Funkcja |
|---|---|---|
| `measurement` | `input_boolean.x2d_pomiar` | Aktywny pomiar |
| `current_cost` | `sensor.x2d_current_print_cost` | Bieżący koszt |
| `current_energy` | `sensor.x2d_current_print_energy` | Bieżące zużycie (kWh) |
| `last_cost` | `input_number.x2d_last_cost` | Koszt ostatniego wydruku |
| `last_energy` | `input_number.x2d_last_energy` | Energia ostatniego wydruku (kWh) |
| `price` | `input_number.x2d_energy_price` | Cena energii za kWh |
| — (automatyzacja i szablony) | `input_number.x2d_energy_start` | Stan licznika na początku pomiaru |

### Ikony na karcie

| Ikona (Material Design Icons) | Znaczenie / działanie |
|---|---|
| `mdi:power` | Steruje gniazdkiem, przed wyłączeniem wymaga potwierdzenia. |
| `mdi:lightbulb-outline` | Włącza i wyłącza oświetlenie komory. |
| `mdi:printer-3d-nozzle-heat` | Temperatura dyszy. |
| `mdi:heating-coil` | Temperatura stołu. |
| `mdi:thermometer` | Temperatura komory. |
| `mdi:fan` | Prędkość wentylatora (%); ikona obraca się podczas pracy. |
| `mdi:lightning-bolt` | Aktualny pobór mocy (W). |
| `mdi:cash` | Bieżący koszt wydruku. |
| `mdi:chart-line` | Energia zużyta podczas wydruku (kWh). |
| `mdi:wallet-outline` | Koszt ostatniego wydruku. |
| `mdi:pencil-outline` | Edycja ceny energii. |

Kliknięcie lub dłuższe przytrzymanie odczytu otwiera okno encji z historią, jeżeli Recorder ją zapisuje. Ikony zasilania i lampki podświetlają się, gdy odpowiednia encja jest włączona.

`language: pl`, `en` lub `auto` — język. `show_costs: false` — bez panelu kosztów. Jeśli nie masz gniazdka z pomiarem energii, wybierz wersję podstawową. Odczyty temperatur i wentylatorów znajdują się bezpośrednio na ilustracji, bez dodatkowych kafelków. Ciepłe elementy są podświetlane. Ikona drzwi służy wyłącznie do podglądu stanu. Ustaw `show_job_name: true`, aby wyświetlić nazwę zadania pod stanem drukowania (w przeciwnym razie jest dostępna po najechaniu na model); `show_name: true` wyświetla nazwę drukarki. Podgląd modelu korzysta z encji obrazu HA i może wyświetlać ostatnią miniaturę, jeżeli integracja ją nadal udostępnia. Nie jest to transmisja z kamery.

### Waluty i lokalne ceny energii

Domyślne `currency: auto` (lub pominięcie tej opcji) korzysta z jednostki pomocnika ceny energii, np. `EUR/kWh` lub `zł/kWh`, a następnie z jednostek encji kosztów albo waluty ustawionej w **Ustawienia → System → Informacje o domu → Region** w HA. Jeśli nie da się ustalić waluty, karta nie dopisuje arbitralnie żadnej. Możesz również wymusić walutę w YAML karty:

```yaml
currency: EUR
# currency_display: symbol  # Opcjonalnie: € zamiast EUR
```

Obsługiwane są m.in. `PLN`, `USD`, `GBP`, `CAD`, `AUD`, `CHF`, `JPY`, `INR`, `BRL`, `VND` i `KWD`. Kody walut pozwalają odróżnić np. dolary amerykańskie, kanadyjskie i australijskie. PLN nadal będzie wyświetlane jako zł w polskiej wersji. Kwoty mają dokładność właściwą walucie, a cena za kWh zachowuje co najmniej dwa i do trzech miejsc po przecinku (więcej dla walut o większej dokładności). Przy automatycznym języku format liczb kosztów uwzględnia język HA. Długie kwoty są automatycznie zmniejszane, aby mieściły się na karcie.

**Karta nie przelicza kursów walut.** Wpisz faktyczną cenę za kWh w lokalnej walucie, np. 0,25 USD/kWh, a nie 25 centów/kWh. Jednostki ceny i kosztów muszą być zgodne. Przy sprzecznych jednostkach karta ostrzega i ukrywa niezgodne wartości, zamiast zmieniać ich oznaczenia. Gdy w już skonfigurowanym HA zmieniasz walutę, zmień także stawkę, jednostki i zapisany koszt ostatniego wydruku; historia nie zostanie przeliczona. Dotychczasowe ustawienia `currency: PLN` działają bez zmian.

## Opcjonalnie – pomiar kosztów energii

Jeżeli masz już własne pomocniki i sensory (np. z poprzedniego dashboardu), użyj ich, zamiast tworzyć duplikaty. Podłącz drukarkę do opisanego wyżej gniazdka pomiarowego. Koszt obliczamy według wzoru **(aktualny licznik kWh − licznik kWh na początku wydruku) × cena za kWh**. Jeżeli licznik obejmuje inne urządzenia, ich zużycie również zostanie doliczone.

1. Skopiuj [pakiet pomocników i sensorów](packages/x2d_costs.yaml) do folderu `packages/` konfiguracji HA. Podmień **wszystkie** wystąpienia `sensor.example_total_energy` na swój licznik. Pakiet jest domyślnie neutralny walutowo, a karta korzysta z ustawień Home Assistanta. Jeśli chcesz mieć jednostki w oknach encji i historii, odkomentuj trzy przykładowe jednostki walutowe i zamień EUR na swój kod ISO (z /kWh w pomocniku ceny). Przykładowe pomocniki mają szerszy zakres i dokładność 0,001, odpowiednie także dla większych nominałów. Jeśli pakiety nie są jeszcze włączone, dodaj (lub uzupełnij istniejącą sekcję `homeassistant:`):
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
   Sprawdź konfigurację HA i uruchom ponownie. Zweryfikuj identyfikatory utworzonych encji — HA może nadać inne nazwy, np. przy istniejących pomocnikach.
2. W pomocniku ceny energii wpisz swoją stawkę. Przełącznik pomiaru pozostaw wyłączony do rozpoczęcia następnego pełnego wydruku. Nie włączaj go ręcznie podczas wydruku bez zanotowania prawdziwej początkowej energii.
3. Skopiuj [blueprint automatyzacji](blueprints/print_cost.yaml) do `config/blueprints/automation/x2d/print_cost.yaml`. Przeładuj automatyzacje lub zrestartuj HA. Utwórz automatyzację z blueprintu **X2D Enhanced - electricity cost per print** i wskaż aktualny etap, licznik kWh, nazwę zadania oraz pięć pomocników. Dla tej drukarki powinna działać tylko jedna automatyzacja kosztów.
4. Dodaj pełną kartę, uzupełniając faktyczne encje. W trakcie wydruku koszt i zużycie rosną; po zakończeniu bieżące wartości wracają do zera, a ostatnie pozostają zapisane. Historia pojawia się od utworzenia sensorów, jeśli Recorder je zapisuje.

### Ograniczenia

- Pomiar startuje przy rozpoznanym etapie przygotowania/drukowania, a kończy się po 10 sekundach stanu `idle`. Może uwzględnić krótki czas bezczynności, ręczne nagrzewanie, kalibrację lub anulowany wydruk. Długa utrata połączenia, reset licznika i zmiany surowych stanów mogą wpływać na dokładność. Spadek licznika przy końcu jest odnotowany bez zapisania błędnego kosztu. Mierzymy koszt prądu, nie filamentu.
- Wyłączenie fizycznego gniazdka odcina prąd; karta prosi o potwierdzenie, lecz nie gwarantuje bezpiecznej możliwości wyłączenia. Nie odcinaj zasilania w trakcie druku, chłodzenia ani konserwacji.
- To niezależna karta, na razie bez podglądu AMS i transmisji na żywo z kamery. Pozostałe standardowe karty HA można dodać obok.
- Grafika jest oryginalną ilustracją stworzoną na podstawie zdjęcia drukarki udostępnionego przez autorkę projektu, nie oficjalnym renderem producenta. Nie dołączamy kodu ani grafiki innych kart.
- Autorka potwierdziła instalację przez HACS i wyświetlanie karty z temperaturami, wentylatorami, miniaturą modelu oraz panelem kosztów. Dokładność pełnego pomiaru kosztów i wszystkie akcje sterowania nadal wymagają osobnych testów.

## Rozwój
Po zmianie kodu lub grafiki uruchom `node scripts/build.mjs`, aby odtworzyć plik instalacyjny HACS. Test wersji źródłowej: `node tests/unit.mjs`, test paczki HACS: `node tests/unit.mjs --bundle`.

Podgląd z przykładowymi danymi: uruchom `python3 -m http.server 8765` i otwórz `http://localhost:8765/tests/demo.html`.

## Licencja
MIT dla naszego kodu i dokumentacji. Szczegóły grafiki: [assets/README.md](assets/README.md).
