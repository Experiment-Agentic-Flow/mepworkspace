import '@angular/compiler';
import * as ProjectsActions from './projects.actions';

describe('Projects Actions', () => {
  const project: any = {};
  const projects = [project];

  it('should create getProjects action', () => {
    const action = ProjectsActions.getProjects({ page: 1, pageSize: 25 });

    expect(action.type).toBe('[Projects] Get Projects');
    expect(action.page).toBe(1);
    expect(action.pageSize).toBe(25);
  });

  it('should create getProjectsSuccess action', () => {
    const action = ProjectsActions.getProjectsSuccess({
      projects,
      totalCount: 10,
      totalActiveProjects: 5,
      totalAvgCompletion: 75,
      append: true,
    });

    expect(action.type).toBe('[Projects] Get Projects Success');
    expect(action.projects).toBe(projects);
    expect(action.totalCount).toBe(10);
    expect(action.append).toBe(true);
  });

  it('should create getProjectsFailure action', () => {
    const error = { message: 'load failed' };
    const action = ProjectsActions.getProjectsFailure({ error });

    expect(action.type).toBe('[Projects] Get Projects Failure');
    expect(action.error).toBe(error);
  });

  it('should create createProject action', () => {
    const action = ProjectsActions.createProject({ project: { name: 'New Project' } });

    expect(action.type).toBe('[Projects] Create Project');
    expect(action.project).toEqual({ name: 'New Project' });
  });

  it('should create createProjectSuccess action', () => {
    const action = ProjectsActions.createProjectSuccess({ project });

    expect(action.type).toBe('[Projects] Create Project Success');
    expect(action.project).toBe(project);
  });

  it('should create createProjectFailure action', () => {
    const error = { message: 'create failed' };
    const action = ProjectsActions.createProjectFailure({ error });

    expect(action.type).toBe('[Projects] Create Project Failure');
    expect(action.error).toBe(error);
  });

  it('should create deleteProject action', () => {
    const action = ProjectsActions.deleteProject({ project });

    expect(action.type).toBe('[Projects] Delete Project');
    expect(action.project).toBe(project);
  });

  it('should create deleteProjectSuccess action', () => {
    const action = ProjectsActions.deleteProjectSuccess({ project });

    expect(action.type).toBe('[Projects] Delete Project Success');
    expect(action.project).toBe(project);
  });

  it('should create deleteProjectFailure action', () => {
    const error = { message: 'delete failed' };
    const action = ProjectsActions.deleteProjectFailure({ error });

    expect(action.type).toBe('[Projects] Delete Project Failure');
    expect(action.error).toBe(error);
  });
});
