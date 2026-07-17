import { signal } from '@angular/core';

export class EstimateCommandSpinnerController {
  private readonly isSpinnerVisibleSignal = signal(false);

  public showSpinner(): void {
    this.isSpinnerVisibleSignal.set(true);
  }

  public hideSpinner(): void {
    this.isSpinnerVisibleSignal.set(false);
  }

  public isSpinnerVisible(): boolean {
    return this.isSpinnerVisibleSignal();
  }
}
