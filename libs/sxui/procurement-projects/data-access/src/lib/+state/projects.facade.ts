import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  AddNewBomModel,
  BomModel,
  CreateBomDefinitionRequest,
  JobContentsSource,
  UpdateBomLineRequest
} from '@hcworkspace/sxui/procurement-projects/model';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as SxuiProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { Actions, ofType } from '@ngrx/effects';
import { BomLineInterface } from '@hcworkspace/sxui/search/feature';

@Injectable()
export class SxuiProjectsFacade extends ProjectsFacade {
  myDistributors$ = this.store.select(projectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery.getApprovedDistributors);
  boms$ = this.store.select(projectsQuery.getBoms);
  bom$ = this.store.select(projectsQuery.getBom);
  bomLines$ = this.store.select(projectsQuery.getBomLines);
  selectedBom$ = this.store.select(projectsQuery.getSelectedBom);
  erpProjects$ = this.store.select(projectsQuery.getErpProjects);
  searchOpenedFromBomPage$ = this.store.select(projectsQuery.getSearchOpenedFromState);
  selectedBomLines$ = this.store.select(projectsQuery.getSelectedBomLines);

  isCreatedBomDefinitionFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.createBomDefinitionFailed));
  isLoadBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesSuccess));
  isLoadBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomLinesFailure));
  isUpdatedBomLineSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineSuccess));
  isUpdatedBomLineFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineFailure));
  isAddNewBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomLinesSuccess));
  isAddNewBomSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomSuccess));
  isAddNewBomFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomFailed));
  isAddNewBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.addNewBomLinesFailure));
  isBomAssociatedWithOrder$ = this.actions$.pipe(ofType(SxuiProjectsActions.setBomAssociationWithOrders));
  isDeleteBomSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomSuccess));
  isDeleteBomFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomFailure));
  isDeleteBomLinesSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomLinesSuccess));
  isDeleteBomLinesFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.deleteBomLinesFailure));

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(SxuiProjectsActions.loadProjectDistributors(distributors));
  }

  deleteProjectDistributor(relationshipId: string) {
    this.store.dispatch(SxuiProjectsActions.deleteProjectDistributor(relationshipId));
  }

  loadBom(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.loadBom({ bomId }));
  }

  loadBoms(projectId = '', pageNumber = 1, pageSize = 100) {
    this.store.dispatch(SxuiProjectsActions.loadBoms({ projectId, pageNumber, pageSize }));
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

  createBomDefinition(createBomDefinitionRequest: CreateBomDefinitionRequest, fileName: File, source: JobContentsSource){
    this.store.dispatch(SxuiProjectsActions.createBomDefinition(createBomDefinitionRequest, fileName, source));
  }

  loadBomLines(bomId: string, pageNumber: number, pageSize: number) {
    this.store.dispatch(SxuiProjectsActions.loadBomLines({bomId, pageNumber, pageSize }));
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

  addNewBom(bom: AddNewBomModel): void {
    this.store.dispatch(SxuiProjectsActions.addNewBom({ bom }));
  }

  deleteBomLines(bomLineIds: string[]) {
    this.store.dispatch(SxuiProjectsActions.deleteBomLines({ bomLineIds }));
  }

  selectedBomLines(selectedBomLines: string[]) {
    this.store.dispatch(SxuiProjectsActions.selectedBomLines({ selectedBomLines: selectedBomLines }))
  }

  checkBomAssociationWithOrders(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.checkBomAssociationWithOrders({ bomId: bomId }));
  }

  deleteBom(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.deleteBom({ bomId: bomId }));
  }
}
