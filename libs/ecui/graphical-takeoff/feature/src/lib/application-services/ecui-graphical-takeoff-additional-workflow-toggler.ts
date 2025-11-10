import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EcuiGraphicalTakeoffAdditionalWorkflowToggler
{
  private isPanelActive = signal<boolean>(false);

  public isTakeoffCalculatorPanelOpen : Signal<boolean> = this.isPanelActive.asReadonly();

  public toggleTakeoffCalculatorPanel() {
    console.log('Toggling Takeoff Calculator Panel. Current state:', this.isPanelActive());
    this.isPanelActive.update(currentValue => !currentValue);
  }

  public setTakeoffCalculatorPanelState(isOpen: boolean) {
    console.log('Setting Takeoff Calculator Panel state to', isOpen);
    this.isPanelActive.set(isOpen);
  }
}