import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { SplitPrimaryDrawingApi } from '@hcworkspace/hcui/split-primary-drawing/api';
import * as SplitPrimaryDrawingBroadcastActions from '../+state/split-primary-drawing-broadcast.actions';
/**
 * `SplitPrimaryDrawingApiService`
 * Implements the SplitPrimaryDrawwingApi interface that provides access to data related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the SplitPrimaryDrawingApiService. It is not intended to be used directly.
 * Consumers should instead inject the SplitPrimaryDrawingApiService abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingApiService implements SplitPrimaryDrawingApi {
  linkAnnotationFinished$: Observable<void>;

  constructor(private actions$: Actions) {

    this.linkAnnotationFinished$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation)
    );
  }

}
