import { TestBed } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';

import * as ProjectsActions from './projects.actions';
import { ProjectsFacade } from './projects.facade';
import { projectsQuery } from './projects.selectors';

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

describe('ProjectsFacade', () => {
	let facade: ProjectsFacade;
	let store: MockStore;
	let actionsSubject: Subject<Action>;
	let selectorProjects: any[];

	beforeEach(() => {
		actionsSubject = new Subject<Action>();
		selectorProjects = [createProject({ id: 'list' })];

		TestBed.configureTestingModule({
			providers: [
				ProjectsFacade,
				provideMockStore({
					selectors: [
						{ selector: projectsQuery.getProjects, value: selectorProjects },
						{ selector: projectsQuery.getTotalProjectCount, value: 10 },
						{ selector: projectsQuery.getTotalActiveProjects, value: 4 },
						{ selector: projectsQuery.getTotalAvgCompletion, value: 55 },
						{ selector: projectsQuery.getPagination, value: { totalItems: 10 } },
						{ selector: projectsQuery.getLoading, value: false },
						{ selector: projectsQuery.getError, value: null },
					],
				}),
				{ provide: Actions, useValue: new Actions(actionsSubject) },
			],
		});

		facade = TestBed.inject(ProjectsFacade);
		store = TestBed.inject(Store) as MockStore;
		jest.spyOn(store, 'dispatch');
	});

	it('should expose selector driven observables', async () => {
		await expect(firstValueFrom(facade.projects$)).resolves.toEqual(selectorProjects);
		await expect(firstValueFrom(facade.totalProjectCount$)).resolves.toBe(10);
		await expect(firstValueFrom(facade.totalActiveProjects$)).resolves.toBe(4);
		await expect(firstValueFrom(facade.totalAvgCompletion$)).resolves.toBe(55);
		await expect(firstValueFrom(facade.pagination$)).resolves.toEqual({ totalItems: 10 });
		await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
		await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
	});

	it('should dispatch getProjects with request payload', () => {
		const request = { pagination: { pageIndex: 1, pageSize: 50 } } as any;
		facade.getProjects(request, 'projects-list');
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.getProjects({ request, apiMessagesContext: 'projects-list' })
		);
	});

	it('should dispatch getProjects without api context when omitted', () => {
		const request = { search: 'demo' } as any;
		facade.getProjects(request);
		expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProjects({ request }));
	});

	it('should dispatch createProject action', () => {
		const project = {
			name: 'Create',
			description: 'Create Desc',
			status: 'pending',
			priority: 'medium',
			materialType: 'steel',
			projectType: 'HVAC',
			startDate: iso,
		} as any;
		facade.createProject(project, 'project-create');
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.createProject({ project, apiMessagesContext: 'project-create' })
		);
	});

	it('should dispatch createProject without api context when omitted', () => {
		const project = {
			name: 'Create',
			description: 'Create Desc',
			status: 'pending',
			priority: 'medium',
			materialType: 'steel',
			projectType: 'HVAC',
			startDate: iso,
		} as any;
		facade.createProject(project);
		expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.createProject({ project }));
	});

	it('should dispatch getProjectById with api context', () => {
		facade.getProjectById('p-1', 'project-detail');
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.getProjectById({ id: 'p-1', apiMessagesContext: 'project-detail' })
		);
	});

	it('should dispatch getProjectById without api context when omitted', () => {
		facade.getProjectById('p-2');
		expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProjectById({ id: 'p-2' }));
	});

	it('should dispatch updateProject without api context when omitted', () => {
		const project = createProject({ id: 'update' });
		facade.updateProject(project.id, project as any);
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.updateProject({ id: project.id, project: project as any })
		);
	});

	it('should dispatch updateProject with api context', () => {
		const project = createProject({ id: 'update-context' });
		facade.updateProject(project.id, project as any, 'project-update');
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.updateProject({ id: project.id, project: project as any, apiMessagesContext: 'project-update' })
		);
	});

	it('should dispatch deleteProject action', () => {
		const project = createProject({ id: 'delete' });
		facade.deleteProject(project.id);
		expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteProject({ id: project.id }));
	});

	it('should dispatch deleteProject with api context', () => {
		const project = createProject({ id: 'delete-context' });
		facade.deleteProject(project.id, 'project-delete');
		expect(store.dispatch).toHaveBeenCalledWith(
			ProjectsActions.deleteProject({ id: project.id, apiMessagesContext: 'project-delete' })
		);
	});

	it('should emit createProjectSuccess$ when action is observed', async () => {
		const action = ProjectsActions.createProjectSuccess({ project: createProject({ id: 'success' }) });
		const emission = firstValueFrom(facade.createProjectSuccess$ as unknown as any);
		actionsSubject.next(action);
		await expect(emission).resolves.toEqual(action);
	});

	it('should emit createProjectFailure$ when action is observed', async () => {
		const action = ProjectsActions.createProjectFailure({ error: { message: 'fail' } });
		const emission = firstValueFrom(facade.createProjectFailure$ as unknown as any);
		actionsSubject.next(action);
		await expect(emission).resolves.toEqual(action);
	});
});
