# X2D Enhanced Dashboard

**Polski** · [English](README.md)

Niezależna karta Lovelace dla Home Assistanta, zaprojektowana dla drukarki Bambu Lab X2D. Łączy autorską wizualizację drukarki, ekranik LCD z postępem, sterowanie lampką i opcjonalnie gniazdkiem, temperatury oraz półprzezroczysty panel kosztów energii.

**Wersja 0.1.1 – testowa.** Instalacja ręczna, jeszcze nie przez HACS. Karta korzysta z encji już dostępnych w Home Assistancie; nie zastępuje integracji drukarki. Projekt nie jest powiązany z producentem.

![Oryginalna wizualizacja drukarki](assets/printer.webp)

## Co oferuje?
- Procent wydruku, pozostały czas i przewidywane zakończenie.
- Temperatury jednej lub dwóch dysz, stołu i komory, opcjonalny wentylator i bieżący etap.
- Przycisk światła oraz opcjonalny przycisk zasilania z potwierdzeniem wyłączenia.
- Półprzezroczysty panel aktualnej mocy i kosztów oraz zapamiętane wartości ostatniego wydruku.
- Kliknięcie lub długie przytrzymanie odczytu otwiera okno encji z historią; kliknięcie ceny umożliwia jej edycję.
- Etykiety PL/EN i konfigurowalna waluta. Nie wymaga `button-card` ani `card-mod`.

## Instalacja karty

1. Pobierz pliki projektu i utwórz katalog `www/x2d-enhanced/` w katalogu konfiguracji HA. Skopiuj do niego `x2d-enhanced-card.js` oraz cały folder `assets/`.
2. **Ustawienia → Panele → Zasoby** (może być wymagany tryb zaawansowany). Dodaj adres `/local/x2d-enhanced/x2d-enhanced-card.js?v=0.1.1` jako **moduł JavaScript**. Odśwież przeglądarkę.
3. W edycji dashboardu dodaj kartę ręczną. Wklej [wersję podstawową](examples/card-minimal.yaml) albo [pełną konfigurację](examples/card.yaml). Zamień przykładowe identyfikatory encji na własne (Narzędzia deweloperskie → Stany). Usuń opcjonalne wiersze, jeśli drukarka nie udostępnia danej funkcji.
4. Zapisz kartę. Na początek użyj pełnej szerokości jednej sekcji dashboardu. Karta nie modyfikuje innych kart.

### Znaczenie pól

| Pole | Co wybrać |
|---|---|
| progress | Postęp drukowania (%) |
| remaining | Pozostały czas (min; obsługuje także s/h/d) |
| end_time | Czas zakończenia (timestamp lub HH:MM) |
| status | Encja aktualnego stanu/etapu drukowania (surowy enum) |
| nozzle / nozzle2 | Temperatura dyszy / opcjonalnie drugiej dyszy |
| bed / chamber | Temperatura stołu / komory |
| fan | Opcjonalna prędkość wentylatora (%) |
| light | Oświetlenie komory (`light.*` lub `switch.*`) |
| power_switch | Opcjonalne gniazdko zasilania (`switch.*`) |
| power | Aktualny pobór mocy |
| measurement | Przełącznik aktywnego pomiaru |
| current_cost / current_energy | Bieżące sensory kosztu / energii |
| last_cost / last_energy | Pomocniki kosztu / zużycia ostatniego wydruku |
| price | Pomocnik ceny prądu za kWh |

`language: pl`, `en` lub `auto` — język. `currency: PLN`, `EUR` itd. — waluta zgodna z jednostką pomocników. `show_costs: false` — bez panelu kosztów. Jeśli nie masz gniazdka z pomiarem energii, wybierz wersję podstawową.

## Opcjonalnie – pomiar kosztów energii

Jeżeli masz już własne pomocniki i sensory (np. z poprzedniego dashboardu), użyj ich, zamiast tworzyć duplikaty. Potrzebujesz narastającego licznika energii w **kWh** oraz sensora mocy.

1. Skopiuj [pakiet pomocników i sensorów](packages/x2d_costs.yaml) do folderu `packages/` konfiguracji HA. Podmień **wszystkie** wystąpienia `sensor.example_total_energy` na swój licznik. Ustaw odpowiednią walutę w jednostkach. Jeśli pakiety nie są jeszcze włączone, dodaj (lub uzupełnij istniejącą sekcję `homeassistant:`):
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
   Sprawdź konfigurację HA i uruchom ponownie. Zweryfikuj identyfikatory utworzonych encji — HA może nadać inne nazwy, np. przy istniejących pomocnikach.
2. W pomocniku ceny energii wpisz swoją stawkę. Przełącznik pomiaru pozostaw wyłączony do rozpoczęcia następnego pełnego wydruku. Nie włączaj go ręcznie podczas wydruku bez zanotowania prawdziwej początkowej energii.
3. Skopiuj [blueprint automatyzacji](blueprints/print_cost.yaml) do `config/blueprints/automation/x2d/print_cost.yaml`. Przeładuj automatyzacje lub zrestartuj HA. Utwórz automatyzację z blueprintu **X2D Enhanced - electricity cost per print** i wskaż aktualny etap, licznik kWh, nazwę zadania oraz pięć pomocników. Dla tej drukarki powinna działać tylko jedna automatyzacja kosztów.
4. Dodaj pełną kartę, uzupełniając faktyczne encje. W trakcie wydruku koszt i zużycie rosną; po zakończeniu bieżące wartości wracają do zera, a ostatnie pozostają zapisane. Historia pojawia się od utworzenia sensorów, jeśli Recorder je zapisuje.

### Ograniczenia wersji testowej

- Pomiar startuje przy rozpoznanym etapie przygotowania/drukowania, a kończy się po 10 sekundach stanu `idle`. Może uwzględnić krótki czas bezczynności, ręczne nagrzewanie, kalibrację lub anulowany wydruk. Długa utrata połączenia, reset licznika i zmiany surowych stanów mogą wpływać na dokładność. Spadek licznika przy końcu jest odnotowany bez zapisania błędnego kosztu. Mierzymy koszt prądu, nie filamentu.
- Wyłączenie fizycznego gniazdka odcina prąd; karta prosi o potwierdzenie, lecz nie gwarantuje bezpiecznej możliwości wyłączenia. Nie odcinaj zasilania w trakcie druku, chłodzenia ani konserwacji.
- To niezależna karta, na razie bez odtwarzania AMS, kamery i miniatury modelu. Pozostałe standardowe karty HA można dodać obok.
- Grafika jest oryginalną ilustracją stworzoną na podstawie zdjęcia drukarki udostępnionego przez autorkę projektu, nie oficjalnym renderem producenta. Nie dołączamy kodu ani grafiki innych kart.
- Nie sprawdzono jeszcze działania na fizycznej drukarce ani w działającej instancji HA. Wersja 0.1.1 jest do testów.

## Rozwój
Podgląd z przykładowymi danymi: uruchom `python3 -m http.server 8765` i otwórz `http://localhost:8765/tests/demo.html`.

## Licencja
MIT dla naszego kodu i dokumentacji. Szczegóły grafiki: [assets/README.md](assets/README.md).
