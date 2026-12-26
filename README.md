# Wieże Hanoi

Klasyczna łamigłówka w przeglądarce. Możesz rozwiązać ją samodzielnie albo popatrzeć, jak krok po kroku robi to algorytm rekurencyjny.

![Gra z pięcioma krążkami na trzech pachołkach](docs/gra.jpg)

## Zasady

Przenieś wszystkie krążki z pachołka A na C.

- W jednym ruchu przenosisz jeden krążek, zawsze ze szczytu.
- Większy krążek nie może leżeć na mniejszym.

## Co potrafi aplikacja

- Gra z liczbą krążków od 1 do 15.
- Automatyczne rozwiązywanie z pauzą między ruchami i możliwością zatrzymania.
- Lista ruchów w bieżącej grze i porównanie z najmniejszą możliwą liczbą.
- Tabela z ostatnim ukończonym przebiegiem dla każdej liczby krążków (do odświeżenia strony).
- Opis działania algorytmu dopasowany do wybranej liczby krążków.

## Uruchomienie

Potrzebujesz [Node.js](https://nodejs.org) w wersji 20.19+, 22.12+ lub 24+.

```bash
git clone https://github.com/CoffeeCod3r/TowerHanoi.git
cd TowerHanoi/algorythm
npm install
npm start
```

Potem otwórz <http://localhost:4200>.

| Polecenie | Co robi |
|---|---|
| `npm start` | uruchamia aplikację lokalnie |
| `npm run build` | buduje wersję produkcyjną |
| `npm test` | uruchamia testy (wymaga Chrome) |

## Jak działa algorytm

Największy krążek można przenieść dopiero wtedy, gdy nic na nim nie leży, a pachołek docelowy jest pusty. Stąd plan w trzech krokach:

1. Odłóż mniejsze krążki na pachołek pomocniczy.
2. Przenieś największy krążek na cel.
3. Połóż mniejsze krążki na nim.

Kroki 1 i 3 to ta sama zagadka, tylko o jeden krążek mniejsza, więc funkcja wywołuje samą siebie:

```ts
Solve(n, from, to, helper) {
  if (n === 0) return;                  // nie ma czego przenosić

  this.Solve(n - 1, from, helper, to);  // 1. mniejsze na bok
  this.MoveDisk(from, to);              // 2. największy na cel
  this.Solve(n - 1, helper, to, from);  // 3. mniejsze na niego
}
```

To wersja uproszczona. Pełna, z pauzami i zatrzymywaniem, jest w pliku [app.ts](algorythm/src/app/app.ts).

### Przebieg dla 3 krążków

| Ruch | Krążek | Skąd → dokąd | A | B | C |
|:-:|:-:|:-:|:-:|:-:|:-:|
| start | | | 1, 2, 3 | – | – |
| 1 | 1 | A → C | 2, 3 | – | 1 |
| 2 | 2 | A → B | 3 | 2 | 1 |
| 3 | 1 | C → B | 3 | 1, 2 | – |
| **4** | **3** | **A → C** | – | 1, 2 | 3 |
| 5 | 1 | B → A | 1 | 2 | 3 |
| 6 | 2 | B → C | 1 | – | 2, 3 |
| 7 | 1 | A → C | – | – | 1, 2, 3 |

### Ile to ruchów?

Najmniejsza liczba ruchów dla `n` krążków to `2ⁿ − 1`. Każdy kolejny krążek podwaja ją i dodaje jeden ruch.

| Krążki | 3 | 5 | 10 | 15 |
|---|---|---|---|---|
| Ruchy | 7 | 31 | 1023 | 32 767 |

## Technologie

Angular 20, TypeScript i CSS, bez dodatkowych bibliotek interfejsu.
