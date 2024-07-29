import * as ProjectsActions from './projects.actions';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

describe('Projects Actions', () => {
  it('should return loadProjects action', () => {
    expect(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }).type).toBe('[Projects] Load Projects');
  });

  it('should return loadProjectsSuccess action', () => {
    expect(ProjectsActions.loadProjectsSuccess({ projects: { items: [] } as Paginated<ProcurementProject> }).type).toBe(
      '[Projects] Load Projects Success'
    );
  });

  it('should return loadProjectsFailure action', () => {
    expect(ProjectsActions.loadProjectsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Projects Failure'
    );
  });

  it('should return setProjectsBreadcrumbs action', () => {
    expect(ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs: [] }).type).toBe(
      '[Projects] Set Projects BreadCrumbs'
    );
  });

  it('should return addNewBreadcrumb action', () => {
    expect(ProjectsActions.addNewBreadcrumb({ projectBreadcrumb: { path: '/projects', name: 'projects' } }).type).toBe(
      '[Projects] Add New Breadcrumb'
    );
  });

  it('should return projectsBreadcrumbsChanged action', () => {
    expect(ProjectsActions.projectsBreadcrumbsChanged({ index: 1 }).type).toBe(
      '[Projects] Projects Breadcrumbs Changed'
    );
  });
});
