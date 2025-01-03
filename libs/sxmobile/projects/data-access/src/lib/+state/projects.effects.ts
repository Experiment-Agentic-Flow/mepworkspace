import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from './projects.actions';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileProjectsService } from '../services/projects.service';
import { Paginated, PresetList, PropertyFilter, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import {
  SxmobileRequisitionsService
} from "@hcworkspace/sxmobile/requisitions/data-access";
import { FilterType } from "@hcworkspace/sxmobile/projects/model";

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
  return {
    property: filterType,
    values:
      action.filterType === filterType
        ? []
        : action.parentFilters.findIndex((item) => item === filterType) > -1
          ? filters
          : [],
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
    protected requisitionsService: SxmobileRequisitionsService,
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

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProducts),
      withLatestFrom(
        this.projectsFacade.selectedList$,
        this.projectsFacade.selectedPresetListsIndustry$,
        this.projectsFacade.selectedSortOrder$,
        this.projectsFacade.getActiveCommodity$,
        this.projectsFacade.getActiveMaterial$,
        this.projectsFacade.getActiveSize$,
        this.projectsFacade.getActiveManufacturer$,
        this.projectsFacade.getActiveItemType$,
      ),
      concatMap(([action, selectedList, industry, sortOrder, commodityFilters, materialFilters, sizeFilters, manufacturerFilters, itemTypeFilters]) => {
        const filters = [
          getFilters(FilterType.Commodity, commodityFilters),
          getFilters(FilterType.Material, materialFilters),
          getFilters(FilterType.Size, sizeFilters),
          getFilters(FilterType.Manufacturer, manufacturerFilters),
          getFilters(FilterType.ItemType, itemTypeFilters),
        ].filter(item => item.values?.length);

        return this.projectsService
          .getProducts(
            action.searchText.trim(),
            selectedList.id,
            action.pageNumber,
            action.pageSize,
            industry,
            sortOrder,
            filters,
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
            catchError((error) => {
              return of(
                ProjectsActions.loadProductsFailure({
                  errorMessage: error,
                })
              );
            })
          );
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
        this.projectsFacade.getActiveCommodity$,
        this.projectsFacade.getActiveMaterial$,
        this.projectsFacade.getActiveSize$,
        this.projectsFacade.getActiveManufacturer$,
        this.projectsFacade.getActiveItemType$
      ),
      concatMap(([action, selectedList, industry, sortOrder, commodityFilters, materialFilters, sizeFilters, manufacturerFilters, itemTypeFilters]) => {
        const filters = [
          getParentFilters(action, FilterType.Commodity, commodityFilters),
          getParentFilters(action, FilterType.Material, materialFilters),
          getParentFilters(action, FilterType.Size, sizeFilters),
          getParentFilters(action, FilterType.Manufacturer, manufacturerFilters),
          getParentFilters(action, FilterType.ItemType, itemTypeFilters),
        ].filter(item => item.values?.length);

        return this.projectsService
          .getProducts(
            action.searchText.trim(),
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
                // todo
                // return ProjectsActions.refreshProducts();
              }
              return ProjectsActions.updateChildFiltersSuccess({
                filterType: action.filterType,
                products: response.body as any,
              });
            }),
            catchError((error) => {
              return of(
                ProjectsActions.loadProductsFailure({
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
