import { inject, Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { act, Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowTakeoffSelectors } from './split-window-takeoff.selector';

@Injectable({
  providedIn: 'root',
})
export class SplitWindowTakeoffFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  public readonly isScaleChangeInProgress$: Observable<boolean> = this.store.select(
    SplitWindowTakeoffSelectors.selectScaleChangeInProgress
  );

  public readonly isScaleChangeInProgress: Signal<boolean> = toSignal(this.isScaleChangeInProgress$);

  public readonly scaleChangeSuccess$: Observable<{drawingId: string;}> = this.actions$.pipe(
    ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess),
    map((action) => ({ drawingId: action.drawingId }))
  );
}
