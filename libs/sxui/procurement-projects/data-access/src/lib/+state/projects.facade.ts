import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  AddNewBomModel,
  BomLineInterface,
  BomLineResponse,
  BomModel,
  CreateBomDefinitionRequest,
  GetBomLinesRequest,
  JobContentsSource,
  UpdateBomLineRequest,
  RefreshItemPricesRequest,
  BatchDeleteRequest,
} from '@hcworkspace/sxui/procurement-projects/model';
import { Store } from '@ngrx/store';
import * as SxuiProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class SxuiProjectsFacade extends ProjectsFacade {
  boms$ = this.store.select(projectsQuery.getBoms);
  bom$ = this.store.select(projectsQuery.getBom);
  bomLines$ = this.store.select(projectsQuery.getBomLines);
  selectedBom$ = this.store.select(projectsQuery.getSelectedBom);
  erpProjects$ = this.store.select(projectsQuery.getErpProjects);
  searchOpenedFromBomPage$ = this.store.select(projectsQuery.getSearchOpenedFromState);
  selectedBomLines$ = this.store.select(projectsQuery.getSelectedBomLines);
  selectedBoms$ = this.store.select(projectsQuery.getSelectedBoms);
  bomImportStarted$ = this.store.select(projectsQuery.getBomImportStarted);

  isCreatedBomDefinitionFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.createBomDefinitionFailed));
  isCreatedBomDefinitionSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.createBomDefinitionSuccess));
  isLoadBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesSuccess));
  isLoadBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesFailure));
  isLoadBomLinesBatchSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesBatchSuccess));
  isLoadBomLinesBatchFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesBatchFailure));
  isUpdatedBomLineSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineSuccess));
  isUpdatedBomLineFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineFailure));
  isAddNewBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomLinesSuccess));
  isAddNewBomSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomSuccess));
  isAddNewBomFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomFailed));
  isAddNewBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomLinesFailure));
  isDeleteBomSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomSuccess));
  isDeleteBomFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomFailure));
  isDeleteBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomLinesSuccess));
  isDeleteBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomLinesFailure));
  isLoadBomsFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsFailure));
  isRefreshPricesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.refreshPricesSuccess));
  isRefreshPricesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.refreshPricesFailure));

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }

  loadBom(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.loadBom({ bomId }));
  }

  loadBoms(projectId = '', pageNumber = 1, pageSize = 100) {
    this.store.dispatch(SxuiProjectsActions.loadBoms({ projectId, pageNumber, pageSize }));
  }

  refreshBoms() {
    this.store.dispatch(SxuiProjectsActions.refreshBoms());
  }

  getProject(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  bomSelected(bom: BomModel) {
    this.store.dispatch(SxuiProjectsActions.bomSelected(bom));
  }

  bomUnloaded() {
    this.store.dispatch(SxuiProjectsActions.bomUnloaded());
  }

  loadErpRegistrations(distributorId: string, queryType: string) {
    this.store.dispatch(SxuiProjectsActions.loadErpRegistrations(distributorId, queryType));
  }

  loadErpProjects(pageNumber = 1, pageSize = 100) {
    this.store.dispatch(SxuiProjectsActions.loadErpProjects({ pageNumber, pageSize }));
  }

  createBomDefinition(
    createBomDefinitionRequest: CreateBomDefinitionRequest,
    fileName: File,
    source: JobContentsSource
  ) {
    this.store.dispatch(SxuiProjectsActions.createBomDefinition(createBomDefinitionRequest, fileName, source));
  }

  loadBomLines(bomId: string, pageNumber: number, pageSize: number) {
    this.store.dispatch(SxuiProjectsActions.loadBomLines({ bomId, pageNumber, pageSize }));
  }

  loadBomLinesBatch(request: GetBomLinesRequest) {
    this.store.dispatch(SxuiProjectsActions.loadBomLinesBatch({ request }));
  }

  updateBomLine(bomLineId: string, operations: UpdateBomLineRequest[]) {
    this.store.dispatch(SxuiProjectsActions.updateBomLine({ bomLineId, operations }));
  }

  addNewBomLines(bomId: string, value: BomLineInterface[]) {
    this.store.dispatch(SxuiProjectsActions.addNewBomLines({ bomId, value }));
  }

  openSearchPageFromBomItem(searchOpenedFromBomPage: boolean): void {
    this.store.dispatch(SxuiProjectsActions.searchOpenedFromBomPage({ searchOpenedFromBomPage }));
  }

  startBomImport(bomImportStarted: boolean): void {
    this.store.dispatch(SxuiProjectsActions.bomImportStarted({ bomImportStarted }));
  }

  addNewBom(bom: AddNewBomModel): void {
    this.store.dispatch(SxuiProjectsActions.addNewBom({ bom }));
  }

  deleteBomLines(operation: BatchDeleteRequest) {
    this.store.dispatch(SxuiProjectsActions.deleteBomLines({ operation }));
  }

  selectedBomLines(selectedBomLines: BomLineResponse[]) {
    this.store.dispatch(SxuiProjectsActions.selectedBomLines({ selectedBomLines: selectedBomLines }));
  }

  selectedBoms(selectedBoms: BomModel[]) {
    this.store.dispatch(SxuiProjectsActions.selectedBoms({ selectedBoms: selectedBoms }));
  }

  deleteBom(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.deleteBom({ bomId: bomId }));
  }

  assignProject(bomId: string, projectId: string) {
    this.store.dispatch(SxuiProjectsActions.assignProject(bomId, projectId));
  }

  refreshPrices(refreshItemsRequest: RefreshItemPricesRequest) {
    this.store.dispatch(SxuiProjectsActions.refreshPrices({ refreshItemsRequest }));
  }
}
