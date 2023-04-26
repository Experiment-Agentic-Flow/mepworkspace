import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { BomModel, CreateBomRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as SxuiProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class SxuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>, protected actions$: Actions) {
    super(store);
  }
  myDistributors$ = this.store.select(projectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery.getApprovedDistributors);
  isCreateBomSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.createBomSuccess));
  isCreateBomFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.createBomFailure));
  isSubmitFileSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.submitFileToSignalRSuccess));
  isSubmitFileFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.submitFileToSignalRFailure));
  boms$ = this.store.select(projectsQuery.getBoms);
  bom$ = this.store.select(projectsQuery.getBom);
  selectedBom$ = this.store.select(projectsQuery.getSelectedBom);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(SxuiProjectsActions.loadProjectDistributors(distributors));
  }

  deleteProjectDistributor(relationshipId: string) {
    this.store.dispatch(SxuiProjectsActions.deleteProjectDistributor(relationshipId));
  }

  createBom(bom: CreateBomRequest) {
    this.store.dispatch(SxuiProjectsActions.createBom( bom ));
  }

  submitBomFile(bom: any) {
    this.store.dispatch(SxuiProjectsActions.submitFileToSignalR( bom ));
  }

  loadBom(bomId: string) {
    this.store.dispatch(SxuiProjectsActions.loadBom({ bomId }));
  }

  loadBoms(projectId: string) {
    this.store.dispatch(SxuiProjectsActions.loadBoms(projectId));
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
}
