import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from './projects.actions';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileProjectsService } from '../services/projects.service';
import { FilterType, Paginated, PresetList, PropertyFilter, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { StateRestoreService } from '@hcworkspace/sxmobile/shared/data-access';
import { Action, Store } from '@ngrx/store';
import { initialState, PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { getProjectsState } from './projects.selectors';

const mockProjectsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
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

const getParentFilters = (action, filterType: FilterType, filters: string[]): PropertyFilter => {
  const shouldIncludeFilters = action.filterType !== filterType && action.parentFilters.includes(filterType);

  return {
    property: filterType,
    values: shouldIncludeFilters ? filters : [],
  };
};

const getFilters = (filterType: FilterType, filters: string[]): PropertyFilter => {
  return { property: filterType, values: filters };
};

@Injectable()
export class SxmobileProjectsEffects {
  constructor(
    protected actions$: Actions,
    protected projectsFacade: SxmobileProjectsFacade,
    protected projectsService: SxmobileProjectsService,
    protected stateRestoreService: StateRestoreService,
    private store: Store<{ [PROJECTS_FEATURE_KEY]: SxmobileProjectsState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: ProjectsActions.projectsStateUpdateInit.type };
  }

  initStateUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.projectsStateUpdateInit),
      withLatestFrom(this.store.select(getProjectsState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return ProjectsActions.updateProjectsState({ restoredState });
      })
    )
  );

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

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProducts),
      withLatestFrom(
        this.projectsFacade.selectedList$,
        this.projectsFacade.selectedPresetListsIndustry$,
        this.projectsFacade.selectedSortOrder$,
        this.projectsFacade.getActiveFilters$
      ),
      switchMap(([action, selectedList, industry, sortOrder, activeFilters]) => {
        const filters = [
          getFilters(FilterType.Commodity, activeFilters.commodity),
          getFilters(FilterType.Material, activeFilters.material),
          getFilters(FilterType.Size, activeFilters.size),
          getFilters(FilterType.Manufacturer, activeFilters.manufacturer),
          getFilters(FilterType.ItemType, activeFilters.itemType),
        ].filter((item) => item.values?.length);

        return this.projectsService
          .getProducts(
            action.searchText?.trim(),
            selectedList.id,
            action.pageNumber,
            action.pageSize,
            industry,
            sortOrder,
            filters
          )
          .pipe(
            map((response) => {
              if (response.status === 204) {
                return ProjectsActions.refreshProducts();
              }
              return ProjectsActions.loadProductsSuccess({
                products: response.body as any,
                mode: action.mode,
              });
            }),
            catchError((error) =>
              of(ProjectsActions.refreshProducts(), ProjectsActions.loadProductsFailure({ errorMessage: error }))
            )
          );
      })
    )
  );

  loadProductsFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProductsFailure),
      switchMap((action) => {
        return of(ProjectsActions.refreshProducts());
      })
    )
  );

  updateChildFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.updateChildFilters),
      withLatestFrom(
        this.projectsFacade.selectedList$,
        this.projectsFacade.selectedPresetListsIndustry$,
        this.projectsFacade.selectedSortOrder$,
        this.projectsFacade.getActiveFilters$
      ),
      concatMap(([action, selectedList, industry, sortOrder, activeFilters]) => {
        const filters = [
          getParentFilters(action, FilterType.Commodity, activeFilters.commodity),
          getParentFilters(action, FilterType.Material, activeFilters.material),
          getParentFilters(action, FilterType.Size, activeFilters.size),
          getParentFilters(action, FilterType.Manufacturer, activeFilters.manufacturer),
          getParentFilters(action, FilterType.ItemType, activeFilters.itemType),
        ].filter((item) => item.values?.length);

        return this.projectsService
          .getProducts(
            action.searchText?.trim(),
            selectedList.id,
            action.pageNumber,
            action.pageSize,
            industry,
            sortOrder,
            filters,
            action.filterType
          )
          .pipe(
            map((response) => {
              if (response.status === 204) {
                return ProjectsActions.updateChildFiltersEmptyResponse();
              }
              return ProjectsActions.updateChildFiltersSuccess({
                filterType: action.filterType,
                products: response.body as any,
              });
            }),
            catchError((error) => {
              return of(
                ProjectsActions.updateChildFiltersFailure({
                  errorMessage: error,
                })
              );
            })
          );
      })
    )
  );

  loadProjectById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProjectById),
      switchMap(({ projectId }) => {
        return this.projectsService.getProjectById(projectId).pipe(
          map((response) => {
            if (response.status === 204) {
              return ProjectsActions.loadProjectByIdSuccess({ project: response.body as any });
            }
            return ProjectsActions.loadProjectByIdSuccess({ project: response.body as any });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadProjectByIdFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
