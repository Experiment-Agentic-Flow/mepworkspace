import { Injectable } from '@angular/core';
import { createEffect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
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
} from './costlibraries.actions';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';

@Injectable()
export class CostLibrariesEffects {
  loadCostlibraries$ = createEffect(() => this.dataPersistence.fetch(CostLibrariesActionTypes.LoadCostLibraries, {
    run: () => {
      return this.costLibrariesService.getCostLibraries().pipe(
        map((data) => {
          return new CostLibrariesLoaded(data);
        })
      );
    },
    onError: (action: LoadCostLibraries, error) => {
      console.error('Error', error);
      return new CostLibrariesLoadError(error);
    },
  }));

  createCostlibraries$ = createEffect(() => this.dataPersistence.pessimisticUpdate(CostLibrariesActionTypes.CreateCostLibrary, {
    run: (action: CreateCostLibrary) => {
      return (
        this.costLibrariesService
          // Must call createCostLibrary (doing more than add)
          .createCostLibrary(action.payload)
          .pipe(mergeMap((data) => [new CostLibraryCreated(data)]))
      );
    },
    onError: (action: CreateCostLibrary, error) => {
      console.error('Error', error);
      return new CostLibraryCreateError(error);
    },
  }));

  getLibraryForSpreadsheet$ = createEffect(() => this.dataPersistence.fetch(CostLibrariesActionTypes.GetLibraryForSpreadsheet, {
    run: (action: GetLibraryForSpreadsheet) => {
      return this.costLibrariesService.getLibraryForSpreadsheet(action.payload).pipe(
        map((data) => {
          const libraryItems = data.items.filter((item) => !item.isDeleted);
          data.items = libraryItems;
          return new GotLibraryForSpreadsheet(data);
        })
      );
    },
    onError: (action: GetLibraryForSpreadsheet, error) => {
      console.error('Error', error);
      return new GetLibraryForSpreadsheetError(error);
    },
  }));

  deleteCostLibrary$ = createEffect(() => this.dataPersistence.fetch(CostLibrariesActionTypes.DeleteCostLibrary, {
    run: (action: DeleteCostLibrary) => {
      return this.costLibrariesService.delete(action.id).pipe(mapTo(new CostLibraryDeleted(action.id)));
    },
    onError: (action: DeleteCostLibrary, error) => {
      return new CostLibraryDeleteError(error);
    },
  }));

  updateCostLibrary$ = createEffect(() => this.dataPersistence.pessimisticUpdate(CostLibrariesActionTypes.UpdateCostLibrary, {
    run: (action: UpdateCostLibrary) => {
      return this.costLibrariesService.update(action.id, action.patch).pipe(
        map((data) => {
          return new CostLibraryUpdated(data);
        })
      );
    },
    onError: (action: UpdateCostLibrary, error) => {
      console.error('Error', error);
      return new CostLibraryUpdateError(error);
    },
  }));

  loadCostlibrariesWithCostCenters$ = createEffect(() => this.dataPersistence.fetch(
    CostLibrariesActionTypes.LoadCostLibrariesWithCostCenters,
    {
      run: () => {
        return this.costLibrariesService.getCostLibrariesWithCostCenters().pipe(
          map((data) => {
            return new CostLibrariesLoaded(data);
          })
        );
      },
      onError: (action: LoadCostLibrariesWithCostCenters, error) => {
        console.error('Error', error);
        return new CostLibrariesLoadError(error);
      },
    }
  ));

  constructor(
    private costLibrariesService: CostLibraryService,
    private dataPersistence: DataPersistence<CostLibrariesPartialState>
  ) {}
}
