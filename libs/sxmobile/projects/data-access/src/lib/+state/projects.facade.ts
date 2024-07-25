import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import * as ProjectsSelectors from './projects.selectors';

@Injectable()
export class SxmobileProjectsFacade {
  projectBreadcrumbs$ = this.store.select(ProjectsSelectors.getProjectBreadcrumbs);

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions
  ) {}

  setProjectBreadcrumbs(projectBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs }));
  }

  addNewBreadcrumb(projectBreadcrumb: Breadcrumb) {
    this.store.dispatch(ProjectsActions.addNewBreadcrumb({ projectBreadcrumb }));
  }

  projectBreadcrumbsChanged(index: number) {
    this.store.dispatch(ProjectsActions.projectsBreadcrumbsChanged({ index }));
  }
}
