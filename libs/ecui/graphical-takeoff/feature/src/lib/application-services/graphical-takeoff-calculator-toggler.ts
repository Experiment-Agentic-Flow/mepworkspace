import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffCalculatorToggler {
  static readonly ecuiTakeoffCalculatorButtonId = 'ecuiTakeoffCalculator';
  static readonly ecuiTakeOffCalculatorAutoOpenSettingsKey = 'ecuiAutoOpenTakeoffCalculator';

  private isPanelActive = signal<boolean>(false);

  public isTakeoffCalculatorPanelOpen: Signal<boolean> = this.isPanelActive.asReadonly();

  public toggleTakeoffCalculatorPanel() {
    this.isPanelActive.update((currentValue) => !currentValue);
  }

  public openTakeoffCalculatorPanel() {
    this.isPanelActive.set(true);
  }

  public closeTakeoffCalculatorPanel() {
    this.isPanelActive.set(false);
  }
}
