import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CostlibrariesPartialState } from './costlibraries.reducer';
import {
  LoadCostlibraries,
  CostlibrariesLoaded,
  CostlibrariesLoadError,
  CostlibrariesActionTypes,
  CreateCostLibrary,
  CostLibraryCreated,
  CostLibraryCreateError
} from './costlibraries.actions';
import { CostlibraryService } from '../../costlibraries/services/costlibrary.service';
import { map, mergeMap } from 'rxjs/operators';

@Injectable()
export class CostlibrariesEffects {
  @Effect()
  loadCostlibraries$ = this.dataPersistence.fetch(CostlibrariesActionTypes.LoadCostlibraries, {
    run: (action: LoadCostlibraries, state: CostlibrariesPartialState) => {
      return this.costLibrariesService.getAllCostLibraries().pipe(
        map(data => {
          return new CostlibrariesLoaded(data);
        })
      );
    },

    onError: (action: LoadCostlibraries, error) => {
      console.error('Error', error);
      return new CostlibrariesLoadError(error);
    }
  });

  @Effect()
  createCostlibraries$ = this.dataPersistence.pessimisticUpdate(CostlibrariesActionTypes.CreateCostLibrary, {
    run: (action: CreateCostLibrary) => {
      return this.costLibrariesService
        .createCostLibrary(action.payload)
        .pipe(mergeMap(data => [new CostLibraryCreated(data)]));
    },
    onError: (action: CreateCostLibrary, error) => {
      console.error('Error', error);
      return new CostLibraryCreateError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private costLibrariesService: CostlibraryService,
    private dataPersistence: DataPersistence<CostlibrariesPartialState>
  ) {}
}
