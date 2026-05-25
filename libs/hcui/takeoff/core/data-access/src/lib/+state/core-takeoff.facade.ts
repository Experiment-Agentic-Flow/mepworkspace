import { Injectable, inject } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';

/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the core takeoff feature library (takeoff-panel)
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  private actions$ = inject(Actions);

  /**
   * Emits when there is an error during takeoff creation or edits
   */
  takeoffError$: Observable<void> = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));

  /**
   * Emits when a takeoff has finished (created, edited or cancelled).
   * Does not emit on error.
   */
  takeoffFinished$: Observable<void> = this.actions$.pipe(
    ofType(
      TakeoffPanelAction.panelCancelled,
      TakeoffPanelAction.panelClosed,
      CoreTakeoffAction.takeoffCommitSuccess,
      CoreTakeoffAction.takeoffEditSuccess
    )
  );
}
