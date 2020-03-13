import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, mergeMap, mapTo } from 'rxjs/operators';

import { CostLibrariesPartialState } from './costlibraries.reducer';
import {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CostLibrariesActionTypes,
  CreateCostLibrary,
  CostLibraryCreated,
  CostLibraryCreateError,
  GetLibraryForSpreadsheet,
  GotLibraryForSpreadsheet,
  GetLibraryForSpreadsheetError,
  DeleteCostLibrary,
  CostLibraryDeleted,
  CostLibraryDeleteError,
  UpdateCostLibrary,
  CostLibraryUpdated,
  CostLibraryUpdateError,
  LoadCostLibrariesWithCostCenters,
  CostLibrariesLoadedWithCostCenters,
  CostLibrariesLoadErrorWithCostCenters
} from './costlibraries.actions';
import { CostLibraryService } from '../../costlibraries/services/costlibrary.service';

import { CostLibraryDto } from '../../costlibraries/models/costlibrary';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';

@Injectable()
export class CostLibrariesEffects {
  @Effect()
  loadCostlibraries$ = this.dataPersistence.fetch(CostLibrariesActionTypes.LoadCostLibraries, {
    run: (action: LoadCostLibraries, state: CostLibrariesPartialState) => {
      return this.costLibrariesService.getCostLibraries().pipe(
        map(data => {
          return new CostLibrariesLoaded(data);
        })
      );
    },
    onError: (action: LoadCostLibraries, error) => {
      console.error('Error', error);
      return new CostLibrariesLoadError(error);
    }
  });

  @Effect()
  createCostlibraries$ = this.dataPersistence.pessimisticUpdate(CostLibrariesActionTypes.CreateCostLibrary, {
    run: (action: CreateCostLibrary) => {
      return this.costLibrariesService
      // Must call createCostLibrary (doing more than add)
        .createCostLibrary(action.payload)
        .pipe(mergeMap(data => [new CostLibraryCreated(data)]));
    },
    onError: (action: CreateCostLibrary, error) => {
      console.error('Error', error);
      return new CostLibraryCreateError(error);
    }
  });

  @Effect()
  getLibraryForSpreadsheet$ = this.dataPersistence.fetch(CostLibrariesActionTypes.GetLibraryForSpreadsheet, {
    run: (action: GetLibraryForSpreadsheet, state: CostLibrariesPartialState) => {
      return this.costLibrariesService.getLibraryForSpreadsheet(action.payload).pipe(
        map(data => {
          return new GotLibraryForSpreadsheet(data);
        })
      );
    },
    onError: (action: GetLibraryForSpreadsheet, error) => {
      console.error('Error', error);
      return new GetLibraryForSpreadsheetError(error);
    }
  });

  @Effect()
  deleteCostLibrary$ = this.dataPersistence.fetch(
    CostLibrariesActionTypes.DeleteCostLibrary,
    {
      run: (action: DeleteCostLibrary) => {
        return this.costLibrariesService.delete(action.id).pipe(
          mapTo(new CostLibraryDeleted(action.id))
      )},
      onError: (action: DeleteCostLibrary, error) => {
        return new CostLibraryDeleteError(error);
      }
    }
  );

  @Effect()
  updateCostLibrary$ = this.dataPersistence.pessimisticUpdate(CostLibrariesActionTypes.UpdateCostLibrary, {
    run: (action: UpdateCostLibrary) => {
      return this.costLibrariesService.update(action.id, action.patch).pipe(
        mapTo(new CostLibraryUpdated())
      );
    },
    onError: (action: UpdateCostLibrary, error) => {
      console.error('Error', error);
      return new CostLibraryUpdateError(error);
    }
  });

  @Effect()
  loadCostlibrariesWithCostCenters$ = this.dataPersistence.fetch(CostLibrariesActionTypes.LoadCostLibrariesWithCostCenters, {
    run: (action: LoadCostLibrariesWithCostCenters, state: CostLibrariesPartialState) => {
      return this.costLibrariesService.getCostLibrariesWithCostCenters().pipe(
        map(data => {
          return new CostLibrariesLoadedWithCostCenters(data);
        })
      );
    },
    onError: (action: LoadCostLibrariesWithCostCenters, error) => {
      console.error('Error', error);
      return new CostLibrariesLoadErrorWithCostCenters(error);
    }
  });

  constructor(
    private actions$: Actions,
    private costLibrariesService: CostLibraryService,
    private dataPersistence: DataPersistence<CostLibrariesPartialState>
  ) {}
}
