import { Injectable } from '@angular/core';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import * as ModelsActions from '../+state/models.actions';
import { map, Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { ModelMetadata } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '../+state/models.facade';

@Injectable({
  providedIn: 'root',
})
export class ModelsApiService implements ModelsApi {
  // State-based observable
  readonly connectModelsDataDownloaded$: Observable<boolean>;
  readonly allModelMetadata$: Observable<ModelMetadata[]>;
  readonly allModelMetadataLoaded$: Observable<boolean>;
  
  // Action-based observables
  readonly downloadConnectModelsSuccess$: Observable<boolean>;
  readonly downloadConnectModelsFailure$: Observable<boolean>;

  constructor(
    private actions$: Actions,
    private modelsFacade: ModelsFacade
  ) {
    this.connectModelsDataDownloaded$ = this.modelsFacade.connectModelsDataDownloaded$;
    this.allModelMetadata$ = this.modelsFacade.allModelMetadata$;
    this.allModelMetadataLoaded$ = this.modelsFacade.allModelMetadataLoaded$;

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
    this.modelsFacade.getAllModelMetadataForAnEstimate(estimateId);
  }
}
