import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from './projects.actions';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileProjectsService } from '../services/projects.service';
import {
  Paginated,
  PresetList,
  ProcurementProject,
  ProductItem,
  PurchaseList,
} from '@hcworkspace/sxmobile/projects/model';
import { RequisitionDetails } from '../../../../model/src/lib/models/requisition-details.model';
import { mockRequisitions } from '../../../../feature/src/lib/assets/constants/mock-requisition-items.const';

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

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadListProducts),
      withLatestFrom(
        this.projectsFacade.selectedList$,
        this.projectsFacade.selectedPresetListsIndustry$,
        this.projectsFacade.selectedSortOrder$,
        this.projectsFacade.getActiveCommodity$,
        this.projectsFacade.getActiveMaterial$,
        this.projectsFacade.getActiveSize$
      ),
      concatMap(([action, selectedList, industry, sortOrder, commodityFilters, materialFilters, sizeFilters]) => {
        return this.projectsService
          .getProducts(
            action.searchQuery.trim(),
            selectedList.id,
            action.pageNumber,
            action.pageSize,
            industry,
            sortOrder,
            commodityFilters,
            materialFilters,
            sizeFilters
          )
          .pipe(
            map((response) => {
              if (response.status === 204) {
                return ProjectsActions.refreshListProducts();
              }
              return ProjectsActions.loadListProductsSuccess({ listProducts: response.body as any });
            }),
            catchError((error) => {
              return of(
                ProjectsActions.loadListProductsFailure({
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

  submitRequisition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.submitQuickList),
      switchMap(({ requisitionPayload }) => {
        return this.projectsService.submitRequisition(requisitionPayload).pipe(
          map(() => {
            return ProjectsActions.submitQuickListSuccess({ projectId: requisitionPayload.projectId });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.submitQuickListFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadRequisitions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadRequisitions),
      concatMap((action) => {
        return this.projectsService.getRequisitions(action.pageNumber, action.pageSize, action.status).pipe(
          map((response) => {
            if (response.status === 204) {
              //todo: remove mock items once testing complete and real data from TSL will be available
              return ProjectsActions.loadRequisitionsSuccess({
                requisitions: {
                  ...emptyRequisitionResponse,
                  totalItems: mockRequisitions.length,
                  totalPages: 0,
                  itemCount: mockRequisitions.length,
                  items: mockRequisitions,
                },
              });
            }
            return ProjectsActions.loadRequisitionsSuccess({ requisitions: response.body });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadRequisitionsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
