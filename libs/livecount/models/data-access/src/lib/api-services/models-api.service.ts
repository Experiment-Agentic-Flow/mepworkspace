import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import * as ModelsActions from '../+state/models.actions';
import { map, Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { ModelsQuery } from '../+state/models.selectors';

@Injectable({
  providedIn: 'root',
})
export class ModelsApiService implements ModelsApi {
  // State-based observable
  readonly connectModelsDataDownloaded$: Observable<boolean>;
  
  // Action-based observables
  readonly downloadConnectModelsSuccess$: Observable<boolean>;
  readonly downloadConnectModelsFailure$: Observable<boolean>;

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.connectModelsDataDownloaded$ = this.store.select(ModelsQuery.getConnectModelsDataDownloaded);

    // Action-based observables
    this.downloadConnectModelsSuccess$ = this.actions$.pipe(
      ofType(ModelsActions.downloadConnectModelsSuccess),
      map(action => action.result)
    );

    this.downloadConnectModelsFailure$ = this.actions$.pipe(
      ofType(ModelsActions.downloadConnectModelsFailure),
      map(() => false)
    );
  }

  getAllModelMetadataForAnEstimate(estimateId: string): void {
    this.store.dispatch(ModelsActions.getAllModelMetadataForAnEstimate({ estimateId }));
  }
}
