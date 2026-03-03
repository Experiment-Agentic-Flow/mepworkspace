import * as ProjectsActions from './projects.actions';
import { ProjectsState, initialState, projectsReducer } from './projects.reducer';

const iso = '2024-01-01T00:00:00.000Z';

const createProject = (overrides: Partial<any> = {}) => ({
	id: '1',
	name: 'Demo Project',
	startDate: iso,
	location: 'Denver',
	status: 'in-progress',
	priority: 'high',
	description: 'Test project',
	materialType: 'steel',
	budget: 1000,
	spent: 100,
	estimatedCompletion: iso,
	completion: 20,
	teamSize: 5,
	...overrides,
}) as any;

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

	it('should replace projects on getProjectsSuccess when append is false', () => {
		const projects = [createProject({ id: '2' })];
		const state = projectsReducer(
			initialState,
			ProjectsActions.getProjectsSuccess({
				projects: projects as any,
				pagination: { totalItems: 5, pageIndex: 0 },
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
		expect(state.totalAssembliesCount).toBe(1);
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
				pagination: { totalItems: 2, pageIndex: 1 },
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

	it('should capture error on createProjectFailure', () => {
		const error = { message: 'create failed' };
		const state = projectsReducer(initialState, ProjectsActions.createProjectFailure({ error }));
		expect(state.error).toEqual(error);
	});

	it('should set loading true on updateProject', () => {
		const project = createProject();
		const state = projectsReducer(initialState, ProjectsActions.updateProject({ id: project.id, project }));
		expect(state.loading).toBe(true);
		expect(state.error).toBeNull();
	});

	it('should update existing project on updateProjectSuccess', () => {
		const existing = createProject({ id: 'update-me', name: 'Old' });
		const updated = createProject({ id: 'update-me', name: 'New' });
		const populated: ProjectsState = { ...initialState, projects: [existing] };
		const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

		expect(state.projects).toEqual([updated]);
		expect(state.loading).toBe(false);
	});

	it('should update selectedProject when updateProjectSuccess matches selection', () => {
		const existing = createProject({ id: 'update-me', name: 'Old' });
		const updated = createProject({ id: 'update-me', name: 'New' });
		const populated: ProjectsState = {
			...initialState,
			projects: [existing],
			selectedProject: existing,
		};
		const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

		expect(state.selectedProject).toEqual(updated);
	});

	it('should add project when updateProjectSuccess does not find existing', () => {
		const updated = createProject({ id: 'new-project' });
		const populated: ProjectsState = { ...initialState, projects: [createProject({ id: 'other' })] };
		const state = projectsReducer(populated, ProjectsActions.updateProjectSuccess({ project: updated }));

		expect(state.projects).toHaveLength(2);
		expect(state.projects[1]).toEqual(updated);
		expect(state.loading).toBe(false);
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
		const state = projectsReducer(populated, ProjectsActions.deleteProject({ id: project.id }));
		expect(state.loading).toBe(true);
	});

	it('should remove project on deleteProjectSuccess', () => {
		const project = createProject({ id: 'remove-me' });
		const populated: ProjectsState = { ...initialState, projects: [project] };
		const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ id: project.id }));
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
		const state = projectsReducer(populated, ProjectsActions.deleteProjectSuccess({ id: project.id }));

		expect(state.selectedProject).toBeNull();
	});

	it('should capture error on deleteProjectFailure', () => {
		const error = { message: 'delete failed' };
		const state = projectsReducer(initialState, ProjectsActions.deleteProjectFailure({ error }));
		expect(state.error).toEqual(error);
		expect(state.loading).toBe(false);
	});
});
