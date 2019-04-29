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
  CostLibraryCreateError,
  CostLibraryDelete,
  CostLibraryDeleted,
  CostLibraryDeleteError
} from './costlibraries.actions';
import { CostlibraryService } from '../../costlibraries/services/costlibrary.service';
import { map, mapTo, mergeMap } from 'rxjs/operators';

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

  @Effect()
  deleteCostlibrary$ = this.dataPersistence.fetch(CostlibrariesActionTypes.CostLibraryDelete, {
    run: (action: CostLibraryDelete) => {
      return this.costLibrariesService.deleteCostLibrary(action.id).pipe(mapTo(new CostLibraryDeleted(action.id)));
    },
    onError: (action: CostLibraryDelete, error) => {
      console.error('Error', error);
      return new CostLibraryDeleteError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private costLibrariesService: CostlibraryService,
    private dataPersistence: DataPersistence<CostlibrariesPartialState>
  ) {}
}
