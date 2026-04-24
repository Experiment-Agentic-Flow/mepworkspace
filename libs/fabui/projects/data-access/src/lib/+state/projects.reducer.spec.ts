import { Project } from '@hcworkspace/fabui/projects/model';
import { describe, expect, it } from '@jest/globals';
import * as ProjectsActions from './projects.actions';
import { ProjectsState, initialState, projectsReducer } from './projects.reducer';

const iso = '2024-01-01T00:00:00.000Z';

const createProject = (overrides: Partial<Project> = {}): Project => ({
  id: '1',
  name: 'Demo Project',
  startDate: iso,
  status: 'in-progress',
  priority: 'high',
  description: 'Test project',
  materialType: 'steel',
  projectType: 'HVAC',
  jobsiteAddress: {
    city: 'Denver',
    stateProvince: 'CO',
  },
  ...overrides,
});

describe('projectsReducer', () => {
  it('should return the initial state when action is unknown', () => {
    const action = { type: 'Unknown' } as any;
    const state = projectsReducer(initialState, action);
    expect(state).toBe(initialState);
  });

  it('should set loading true on getProjects', () => {
    const state = projectsReducer(initialState, ProjectsActions.getProjects({ page: 1, pageSize: 10 }));
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set loading true on getTCProjects', () => {
    const state = projectsReducer(initialState, ProjectsActions.getTCProjects({}));

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set tcProjects on getTCProjectsSuccess', () => {
    const tcProjects = [{ id: 'tc-1', name: 'TC Project' }] as any;
    const state = projectsReducer(initialState, ProjectsActions.getTCProjectsSuccess({ tcProjects }));

    expect(state.tcProjects).toEqual(tcProjects);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should capture error on getTCProjectsFailure', () => {
    const error = { message: 'tc failed' };
    const state = projectsReducer(initialState, ProjectsActions.getTCProjectsFailure({ error }));

    expect(state.loading).toBe(false);
    expect(state.error).toEqual(error);
  });

  it('should clear error on getLatestProjectColor', () => {
    const populated: ProjectsState = {
      ...initialState,
      error: { message: 'stale error' },
    };

    const state = projectsReducer(populated, ProjectsActions.getLatestProjectColor({}));

    expect(state.error).toBeNull();
  });

  it('should set latestProjectColor on getLatestProjectColorSuccess', () => {
    const state = projectsReducer(initialState, ProjectsActions.getLatestProjectColorSuccess({ color: '#2E7D32' }));

    expect(state.latestProjectColor).toBe('#2E7D32');
    expect(state.error).toBeNull();
  });

  it('should capture error on getLatestProjectColorFailure', () => {
    const error = { message: 'color lookup failed' };
    const populated: ProjectsState = {
      ...initialState,
      latestProjectColor: '#E6194B',
    };

    const state = projectsReducer(populated, ProjectsActions.getLatestProjectColorFailure({ error }));

    expect(state.latestProjectColor).toBe('#E6194B');
    expect(state.error).toEqual(error);
  });

  it('should replace projects on getProjectsSuccess when append is false', () => {
    const projects = [createProject({ id: '2' })];
    const state = projectsReducer(
      initialState,
      ProjectsActions.getProjectsSuccess({
        projects: projects as any,
        pagination: { totalItems: 5, pageIndex: 0, pageSize: 25 } as any,
        totalProjectCount: 5,
        totalAssembliesCount: 1,
        totalActiveProjects: 2,
        totalAvgCompletion: 70,
        append: false,
      })
    );

    expect(state.projects).toEqual(projects);
    expect(state.loading).toBe(false);
    expect(state.totalProjectCount).toBe(5);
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
        projects: [newProject] as any,
        pagination: { totalItems: 2, pageIndex: 1, pageSize: 25 } as any,
        totalProjectCount: 2,
        totalActiveProjects: 1,
        totalAvgCompletion: 60,
        append: true,
      })
    );

    expect(state.projects).toHaveLength(2);
    expect(state.projects[1]).toEqual(newProject);
  });

  it('should capture error on getProjectsFailure', () => {
    const error = { message: 'load failed' };
    const state = projectsReducer(initialState, ProjectsActions.getProjectsFailure({ error }));
    expect(state.loading).toBe(false);
    expect(state.error).toEqual(error);
  });

  it('should set selectedProjectLoading true on getProjectById', () => {
    const state = projectsReducer(initialState, ProjectsActions.getProjectById({ id: 'project-1' }));

    expect(state.selectedProjectLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set selectedProject on getProjectByIdSuccess', () => {
    const project = createProject({ id: 'project-1' });
    const state = projectsReducer(initialState, ProjectsActions.getProjectByIdSuccess({ project }));

    expect(state.selectedProject).toEqual(project);
    expect(state.selectedProjectLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should capture error on getProjectByIdFailure', () => {
    const error = { message: 'get by id failed' };
    const state = projectsReducer(initialState, ProjectsActions.getProjectByIdFailure({ error }));

    expect(state.selectedProjectLoading).toBe(false);
    expect(state.error).toEqual(error);
  });

  it('should set loading true on createProject', () => {
    const state = projectsReducer(
      initialState,
      ProjectsActions.createProject({
        project: {
          name: 'Create Project',
          description: 'Create Description',
          status: 'pending',
          priority: 'medium',
          materialType: 'steel',
          projectType: 'HVAC',
          startDate: iso,
        },
      })
    );
    expect(state.loading).toBe(true);
  });

  it('should add project on createProjectSuccess', () => {
    const project = createProject({ id: 'added' });
    const state = projectsReducer(initialState, ProjectsActions.createProjectSuccess({ project }));
    expect(state.projects).toEqual([project]);
    expect(state.loading).toBe(false);
  });

  it('should capture error on createProjectFailure', () => {
    const error = { message: 'create failed' };
    const state = projectsReducer(initialState, ProjectsActions.createProjectFailure({ error }));
    expect(state.error).toEqual(error);
  });

  it('should update existing project on updateProjectSuccess', () => {
    const existing = createProject({ id: 'update-me', name: 'Old' });
    const updated = createProject({ id: 'update-me', name: 'New' });
    const populated: ProjectsState = { ...initialState, projects: [existing] };
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

    expect(state.projects).toEqual([updated]);
    expect(state.loading).toBe(false);
  });

  it('should set loading true on updateProject', () => {
    const state = projectsReducer(
      initialState,
      ProjectsActions.updateProject({
        id: 'project-1',
        project: {
          name: 'Updated Project',
          description: 'Updated Description',
          status: 'in-progress',
          priority: 'high',
          materialType: 'steel',
          projectType: 'HVAC',
          startDate: iso,
        },
      })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should add project when updateProjectSuccess does not find existing', () => {
    const updated = createProject({ id: 'new-project' });
    const populated: ProjectsState = { ...initialState, projects: [createProject({ id: 'other' })] };
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

    expect(state.projects).toHaveLength(2);
    expect(state.projects[1]).toEqual(updated);
  });

  it('should update selectedProject when updateProjectSuccess matches selection', () => {
    const existing = createProject({ id: 'selected', name: 'Old' });
    const updated = createProject({ id: 'selected', name: 'New' });
    const populated: ProjectsState = {
      ...initialState,
      projects: [existing],
      selectedProject: existing,
    };
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

    expect(state.selectedProject).toEqual(updated);
  });

  it('should keep selectedProject when updateProjectSuccess does not match selection', () => {
    const selectedProject = createProject({ id: 'selected-project' });
    const updated = createProject({ id: 'different-project', name: 'Updated' });
    const populated: ProjectsState = {
      ...initialState,
      projects: [selectedProject, updated],
      selectedProject,
    };
    const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

    expect(state.selectedProject).toEqual(selectedProject);
  });

  it('should set loading true on deleteProject', () => {
    const project = createProject();
    const populated: ProjectsState = { ...initialState, projects: [project] };
    const state = projectsReducer(populated, ProjectsActions.deleteProject({ id: project.id as string }));
    expect(state.loading).toBe(true);
  });

  it('should remove project on deleteProjectSuccess', () => {
    const project = createProject({ id: 'remove-me' });
    const populated: ProjectsState = { ...initialState, projects: [project] };
    const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ id: project.id as string }));
    expect(state.projects).toHaveLength(0);
    expect(state.loading).toBe(false);
  });

  it('should clear selectedProject when deleteProjectSuccess matches selection', () => {
    const project = createProject({ id: 'remove-selected' });
    const populated: ProjectsState = {
      ...initialState,
      projects: [project],
      selectedProject: project,
    };
    const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ id: project.id as string }));

    expect(state.selectedProject).toBeNull();
  });

  it('should keep selectedProject when deleteProjectSuccess deletes another project', () => {
    const selectedProject = createProject({ id: 'keep-selected' });
    const deleteProject = createProject({ id: 'remove-other' });
    const populated: ProjectsState = {
      ...initialState,
      projects: [selectedProject, deleteProject],
      selectedProject,
    };
    const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ id: deleteProject.id as string }));

    expect(state.selectedProject).toEqual(selectedProject);
  });

  it('should capture error on deleteProjectFailure', () => {
    const error = { message: 'delete failed' };
    const state = projectsReducer(initialState, ProjectsActions.deleteProjectFailure({ error }));
    expect(state.error).toEqual(error);
    expect(state.loading).toBe(false);
  });

  it('should capture error on updateProjectFailure', () => {
    const error = { message: 'update failed' };
    const state = projectsReducer(initialState, ProjectsActions.updateProjectFailure({ error }));

    expect(state.loading).toBe(false);
    expect(state.error).toEqual(error);
  });
});
