import { ChangeDetectorRef, Component, inject } from '@angular/core';

// jeden zapisany ruch
interface Move {
  nr: number;
  disk: number;
  from: number;
  to: number;
  after: number[][]; // jak wygladaly wieze po tym ruchu
}

// caly zapisany przebieg gry
interface Run {
  moves: Move[];
  auto: boolean; // true = rozwiazal algorytm, false = gracz
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public names = ['A', 'B', 'C'];

  public height = 3;
  public towers: number[][] = [[1, 2, 3], [], []];
  public selected: number | null = null;

  public moves: Move[] = [];                // ruchy w tej grze
  public lastRuns: Record<number, Run> = {}; // ostatni przebieg dla danej liczby krazkow

  public won = false;
  public solving = false;
  public stopping = false;

  private cdr = inject(ChangeDetectorRef);

  // najmniejsza mozliwa liczba ruchow
  MinMoves() {
    return 2 ** this.height - 1;
  }

  SetHeight(value: number) {
    this.height = value;

    const tower: number[] = [];
    for (let i = 1; i <= value; i++) {
      tower.push(i);
    }
    this.towers = [tower, [], []];
    this.selected = null;
    this.moves = [];
    this.won = false;
  }

  MoveDisk(from: number, to: number) {
    if (this.towers[from].length === 0) return;

    // szczyt wiezy to pierwszy element tablicy
    const disk = this.towers[from][0];
    const target = this.towers[to][0];
    if (from === to) return;
    if (target !== undefined && target < disk) return; // wiekszego nie kladziemy na mniejszy

    this.towers[from].shift();
    this.towers[to].unshift(disk);

    this.moves.push({
      nr: this.moves.length + 1,
      disk: disk,
      from: from,
      to: to,
      after: this.towers.map(tower => [...tower]) // kopia, zeby kolejne ruchy jej nie zmienily
    });

    if (this.towers[2].length === this.height) {
      this.won = true;
      this.lastRuns[this.height] = { moves: this.moves, auto: this.solving };
    }
  }

  SelectTower(t: number) {
    if (this.solving || this.won) return;

    if (this.selected === null) {
      if (this.towers[t].length > 0) this.selected = t;
    } else {
      this.MoveDisk(this.selected, t);
      this.selected = null;
    }
  }

  Wait(ms: number) {
    return new Promise<void>(resolve => setTimeout(resolve, ms));
  }

  async Solve(n: number, from: number, to: number, helper: number) {
    if (n === 0 || this.stopping) return;

    await this.Solve(n - 1, from, helper, to);   // 1. mniejsze na bok
    if (this.stopping) return;

    this.MoveDisk(from, to);                     // 2. najwiekszy na cel
    this.cdr.markForCheck();                     // odswiez widok
    await this.Wait(500);                        // poczekaj 0,5 s

    await this.Solve(n - 1, helper, to, from);   // 3. mniejsze na niego
  }

  async Start() {
    if (this.solving) return;
    this.solving = true;
    this.SetHeight(this.height);   // wszystkie krazki na pierwszy pacholek
    await this.Solve(this.height, 0, 2, 1);
    this.solving = false;
    this.stopping = false;
    this.cdr.markForCheck();
  }

  Stop() {
    this.stopping = true;
  }
}
