import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as ProjectsDesktopBetaUiProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class ProjectsDesktopBetaUiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(projectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery.getApprovedDistributors);
  boms$ = this.store.select(projectsQuery.getBoms);
  selectedBom$ = this.store.select(projectsQuery.getSelectedBom);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(ProjectsDesktopBetaUiProjectsActions.loadProjectDistributors(distributors));
  }

  deleteProjectDistributor(relationshipId: string) {
    this.store.dispatch(ProjectsDesktopBetaUiProjectsActions.deleteProjectDistributor(relationshipId));
  }

  loadBoms(projectId: string) {
    this.store.dispatch(ProjectsDesktopBetaUiProjectsActions.loadBoms(projectId));
  }

  getProject(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  bomUnloaded() {
    this.store.dispatch(ProjectsDesktopBetaUiProjectsActions.bomUnloaded());
  }
}
