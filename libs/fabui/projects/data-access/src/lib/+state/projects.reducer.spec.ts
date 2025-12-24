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
				totalCount: 5,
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
				totalCount: 2,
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
