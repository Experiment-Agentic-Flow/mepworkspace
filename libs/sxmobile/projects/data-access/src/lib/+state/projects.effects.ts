import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from './projects.actions';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileProjectsService } from '../services/projects.service';
import { Paginated, PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { RequisitionDetails } from "@hcworkspace/sxmobile/requisitions/model";
import {
  SxmobileRequisitionsService
} from "@hcworkspace/sxmobile/requisitions/data-access";
import { FilterType } from "../../../../model/src/lib/enums/filter-type.enum";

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

const mockProductsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 100,
} as Paginated<ProductItem>;

const emptyRequisitionResponse = {
  items: [],
  itemCount: 0,
  totalPages: 0,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 25,
} as Paginated<RequisitionDetails>;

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
          {
            property: FilterType.Commodity,
            values: commodityFilters
          },
          {
            property: FilterType.Material,
            values: materialFilters
          },
          {
            property: FilterType.Size,
            values: sizeFilters
          },
          {
            property: FilterType.Manufacturer,
            values: manufacturerFilters
          },
          {
            property: FilterType.ItemType,
            values: itemTypeFilters
          },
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
          {
            property: FilterType.Commodity,
            values: action.filterType === FilterType.Commodity ? [] : (action.parentFilters.findIndex(item => item === FilterType.Commodity) > -1 ? commodityFilters : []),
          },
          {
            property: FilterType.Material,
            values: action.filterType === FilterType.Material ? [] : (action.parentFilters.findIndex(item => item === FilterType.Material) > -1 ? materialFilters : []),
          },
          {
            property: FilterType.Size,
            values: action.filterType === FilterType.Size ? [] : (action.parentFilters.findIndex(item => item === FilterType.Size) > -1 ? sizeFilters : []),
          },
          {
            property: FilterType.Manufacturer,
            values: action.filterType === FilterType.Manufacturer ? [] : (action.parentFilters.findIndex(item => item === FilterType.Manufacturer) > -1 ? manufacturerFilters : []),
          },
          {
            property: FilterType.ItemType,
            values: action.filterType === FilterType.ItemType ? [] : (action.parentFilters.findIndex(item => item === FilterType.ItemType) > -1 ? itemTypeFilters : []),
          },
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
