import { inject, Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { SplitWindowTakeoffSelectors } from './split-window-takeoff.selector';

@Injectable({
  providedIn: 'root',
})
export class SplitWindowTakeoffFacade {
  private readonly store = inject(Store);

  public readonly isScaleChangeInProgress$: Observable<boolean> = this.store.select(
    SplitWindowTakeoffSelectors.selectScaleChangeInProgress
  );

  public readonly isScaleChangeInProgress: Signal<boolean> = toSignal(this.isScaleChangeInProgress$, {
    initialValue: false,
  });
}
