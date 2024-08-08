import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from './projects.actions';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileProjectsService } from '../services/projects.service';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { PresetList } from '../../../../model/src/lib/models/preset-list';
import { PurchaseList } from '../../../../model/src/lib/models/purchase-list';

const mockProjectsResponse = {
  items: [],
  itemCount: 1,
  totalPages: 1,
  totalItems: 1,
  pageNumber: 1,
  pageSize: 100,
} as Paginated<ProcurementProject>;

const mockPresetListsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 100,
} as Paginated<PresetList>;

const mockPurchaseListsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 100,
} as Paginated<PurchaseList>;

@Injectable()
export class SxmobileProjectsEffects {
  constructor(
    protected actions$: Actions,
    protected projectsFacade: SxmobileProjectsFacade,
    protected projectsService: SxmobileProjectsService
  ) {}

  loadProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProjects),
      concatMap((action) => {
        return this.projectsService.getProjects(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              return ProjectsActions.loadProjectsSuccess({ projects: mockProjectsResponse });
            }
            return ProjectsActions.loadProjectsSuccess({ projects: response.body });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadProjectsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadPresetLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadPresetLists),
      concatMap((action) => {
        return this.projectsService.getPresetLists(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              return ProjectsActions.loadPresetListsSuccess({ presetLists: mockPresetListsResponse });
            }
            return ProjectsActions.loadPresetListsSuccess({ presetLists: response.body });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadPresetListsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadPurchaseLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadPurchaseLists),
      concatMap((action) => {
        return this.projectsService.getPurchaseLists(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              return ProjectsActions.loadPurchaseListsSuccess({ purchaseLists: mockPurchaseListsResponse });
            }
            return ProjectsActions.loadPurchaseListsSuccess({ purchaseLists: response.body });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadPurchaseListsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
