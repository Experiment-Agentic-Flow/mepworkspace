import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffCalculatorToggler {
  static readonly ecuiTakeoffCalculatorButtonId = 'ecuiTakeoffCalculator';

  private isPanelActive = signal<boolean>(false);

  public isTakeoffCalculatorPanelOpen: Signal<boolean> = this.isPanelActive.asReadonly();

  public toggleTakeoffCalculatorPanel() {
    this.isPanelActive.update((currentValue) => !currentValue);
  }

  public closeTakeoffCalculatorPanel() {
    this.isPanelActive.set(false);
  }
}
