import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';
import { map, mergeMap, mapTo } from 'rxjs/operators';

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
import { CostLibraryService } from '../../services/costlibrary.service';

@Injectable()
export class CostLibrariesEffects {
  loadCostlibraries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.LoadCostLibraries),
      fetch({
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
      })
    )
  );

  createCostlibraries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.CreateCostLibrary),
      pessimisticUpdate({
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
      })
    )
  );

  getLibraryForSpreadsheet$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.GetLibraryForSpreadsheet),
      fetch({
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
      })
    )
  );

  deleteCostLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.DeleteCostLibrary),
      fetch({
        run: (action: DeleteCostLibrary) => {
          return this.costLibrariesService.delete(action.id).pipe(mapTo(new CostLibraryDeleted(action.id)));
        },
        onError: (action: DeleteCostLibrary, error) => {
          return new CostLibraryDeleteError(error);
        },
      })
    )
  );

  updateCostLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.UpdateCostLibrary),
      pessimisticUpdate({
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
      })
    )
  );

  loadCostlibrariesWithCostCenters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CostLibrariesActionTypes.LoadCostLibrariesWithCostCenters),
      fetch({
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
      })
    )
  );

  constructor(private costLibrariesService: CostLibraryService, private actions$: Actions) {}
}
