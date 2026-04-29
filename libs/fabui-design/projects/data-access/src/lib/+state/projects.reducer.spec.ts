import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/projects/models';
import { Action } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';
import { ProjectsState, initialState, projectsReducer } from './projects.reducer';

const iso = '2024-01-01T00:00:00.000Z';

const createProject = (overrides: Partial<Project> = {}): Project => ({
  id: '1',
  name: 'Demo Project',
  startDate: iso,
  location: 'Denver',
  status: ProjectStatus.Active,
  priority: ProjectPriority.High,
  description: 'Test project',
  materialType: 'steel',
  budget: 1000,
  spent: 100,
  estimatedCompletion: iso,
  completion: 20,
  teamSize: 5,
  ...overrides,
});

describe('projectsReducer', () => {
  it('should return the initial state when action is unknown', () => {
    const action: Action = { type: 'Unknown' };
    const state = projectsReducer(initialState, action);
    expect(state).toBe(initialState);
  });

  it('should set loading true on getProjects', () => {
    const state = projectsReducer(initialState, ProjectsActions.getProjects({ page: 1, pageSize: 10 }));
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should replace projects on getProjectsSuccess when append is false', () => {
    const projects: Project[] = [createProject({ id: '2' })];
    const state = projectsReducer(
      initialState,
      ProjectsActions.getProjectsSuccess({
        response: {
          data: projects,
          pagination: { pageIndex: 0, pageSize: 10, totalItems: 5, totalPages: 1, hasPrevious: false, hasNext: false },
          meta: { totalActiveProjects: 2, totalAvgCompletion: 70 },
        },
        append: false,
      })
    );

    expect(state.projects).toEqual(projects);
    expect(state.loading).toBe(false);
    expect(state.pagination?.totalItems).toBe(5);
  });

  it('should append projects on getProjectsSuccess when append is true', () => {
    const existingState: ProjectsState = {
      ...initialState,
      projects: [createProject({ id: 'existing' })],
    };
    const newProject = createProject({ id: 'new' });
    const state = projectsReducer(
      existingState,
      ProjectsActions.getProjectsSuccess({
        response: {
          data: [newProject],
          pagination: { pageIndex: 1, pageSize: 10, totalItems: 2, totalPages: 1, hasPrevious: true, hasNext: false },
          meta: { totalActiveProjects: 1, totalAvgCompletion: 60 },
        },
        append: true,
      })
    );

    expect(state.projects).toHaveLength(2);
    expect(state.projects[1]).toEqual(newProject);
  });

  it('should set stats to null on getProjectsSuccess when meta is undefined', () => {
    const state = projectsReducer(
      initialState,
      ProjectsActions.getProjectsSuccess({
        response: {
          data: [],
          pagination: { pageIndex: 0, pageSize: 10, totalItems: 0, totalPages: 0, hasPrevious: false, hasNext: false },
          meta: undefined,
        },
        append: false,
      })
    );
    expect(state.stats).toBeNull();
  });

  it('should capture error on getProjectsFailure', () => {
    const error = { message: 'load failed' };
    const state = projectsReducer(initialState, ProjectsActions.getProjectsFailure({ error }));
    expect(state.loading).toBe(false);
    expect(state.error).toEqual(error);
  });

  it('should set loading true on createProject', () => {
    const state = projectsReducer(initialState, ProjectsActions.createProject({ project: createProject() }));
    expect(state.loading).toBe(true);
  });

  it('should add project on createProjectSuccess', () => {
    const project = createProject({ id: 'added' });
    const state = projectsReducer(initialState, ProjectsActions.createProjectSuccess({ project }));
    expect(state.projects).toEqual([project]);
    expect(state.loading).toBe(false);
  });

  it('should increment pagination totalItems when pagination exists on createProjectSuccess', () => {
    const stateWithPagination: ProjectsState = {
      ...initialState,
      pagination: { pageIndex: 0, pageSize: 10, totalItems: 3, totalPages: 1, hasPrevious: false, hasNext: false },
    };
    const project = createProject({ id: 'new-with-pagination' });
    const state = projectsReducer(stateWithPagination, ProjectsActions.createProjectSuccess({ project }));
    expect(state.pagination?.totalItems).toBe(4);
    expect(state.projects).toContainEqual(project);
  });

  it('should capture error on createProjectFailure', () => {
    const error = { message: 'create failed' };
    const state = projectsReducer(initialState, ProjectsActions.createProjectFailure({ error }));
    expect(state.error).toEqual(error);
  });

  it('should set loading true on updateProject', () => {
    const state = projectsReducer(
      initialState,
      ProjectsActions.updateProject({ id: '1', project: { name: 'Updated' } })
    );
    expect(state.loading).toBe(true);
  });

  it('should merge updated project on updateProjectSuccess', () => {
    const existing = createProject({ id: 'up1', name: 'Old Name' });
    const populated: ProjectsState = { ...initialState, projects: [existing] };
    const updated = createProject({ id: 'up1', name: 'New Name' });
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));
    expect(state.projects[0].name).toBe('New Name');
    expect(state.loading).toBe(false);
  });

  it('should leave non-matching projects unchanged on updateProjectSuccess', () => {
    const otherProject = createProject({ id: 'other', name: 'Other' });
    const populated: ProjectsState = { ...initialState, projects: [otherProject] };
    const updated = createProject({ id: 'different-id', name: 'Different' });
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));
    expect(state.projects[0]).toEqual(otherProject);
  });

  it('should capture error on updateProjectFailure', () => {
    const error = { message: 'update failed' };
    const state = projectsReducer(initialState, ProjectsActions.updateProjectFailure({ error }));
    expect(state.error).toEqual(error);
    expect(state.loading).toBe(false);
  });

  it('should set loading true on deleteProject', () => {
    const project = createProject();
    const populated: ProjectsState = { ...initialState, projects: [project] };
    const state = projectsReducer(populated, ProjectsActions.deleteProject({ project }));
    expect(state.loading).toBe(true);
  });

  it('should remove project on deleteProjectSuccess', () => {
    const project = createProject({ id: 'remove-me' });
    const populated: ProjectsState = { ...initialState, projects: [project] };
    const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ project }));
    expect(state.projects).toHaveLength(0);
    expect(state.loading).toBe(false);
  });

  it('should capture error on deleteProjectFailure', () => {
    const error = { message: 'delete failed' };
    const state = projectsReducer(initialState, ProjectsActions.deleteProjectFailure({ error }));
    expect(state.error).toEqual(error);
    expect(state.loading).toBe(false);
  });
});
