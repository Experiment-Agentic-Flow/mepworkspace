import { TestBed } from '@angular/core/testing';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/projects/models';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';

import * as ProjectsActions from './projects.actions';
import { ProjectsFacade } from './projects.facade';
import { projectsQuery } from './projects.selectors';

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

describe('ProjectsFacade', () => {
  let facade: ProjectsFacade;
  let store: MockStore;
  let actionsSubject: Subject<Action>;
  let selectorProjects: Project[];

  beforeEach(() => {
    actionsSubject = new Subject<Action>();
    selectorProjects = [createProject({ id: 'list' })];

    TestBed.configureTestingModule({
      providers: [
        ProjectsFacade,
        provideMockStore({
          selectors: [
            { selector: projectsQuery.getProjects, value: selectorProjects },
            {
              selector: projectsQuery.getPagination,
              value: { pageIndex: 0, pageSize: 100, totalItems: 10, totalPages: 1, hasPrevious: false, hasNext: false },
            },
            { selector: projectsQuery.getStats, value: { totalActiveProjects: 4, totalAvgCompletion: 55 } },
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
    const pagination = await firstValueFrom(facade.pagination$);
    expect(pagination?.totalItems).toBe(10);
    const stats = await firstValueFrom(facade.stats$);
    expect(stats?.totalActiveProjects).toBe(4);
    expect(stats?.totalAvgCompletion).toBe(55);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });

  it('should dispatch getProjects with provided paging', () => {
    facade.getProjects(2, 50);
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProjects({ page: 2, pageSize: 50 }));
  });

  it('should dispatch getProjects with defaults when omitted', () => {
    facade.getProjects();
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProjects({ page: 1, pageSize: 100 }));
  });

  it('should dispatch createProject action', () => {
    const project = createProject({ id: 'create' });
    facade.createProject(project);
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.createProject({ project }));
  });

  it('should dispatch updateProject action', () => {
    const partial = { name: 'Updated' };
    facade.updateProject('up1', partial);
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.updateProject({ id: 'up1', project: partial }));
  });

  it('should dispatch deleteProject action', () => {
    const project = createProject({ id: 'delete' });
    facade.deleteProject(project);
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteProject({ project }));
  });

  it('should emit createProjectSuccess$ when action is observed', async () => {
    const action = ProjectsActions.createProjectSuccess({ project: createProject({ id: 'success' }) });
    const emission = firstValueFrom(facade.createProjectSuccess$);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });

  it('should emit createProjectFailure$ when action is observed', async () => {
    const action = ProjectsActions.createProjectFailure({ error: { message: 'fail' } });
    const emission = firstValueFrom(facade.createProjectFailure$);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });

  it('should emit updateProjectSuccess$ when action is observed', async () => {
    const action = ProjectsActions.updateProjectSuccess({ project: createProject({ id: 'updated' }) });
    const emission = firstValueFrom(facade.updateProjectSuccess$);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });

  it('should emit updateProjectFailure$ when action is observed', async () => {
    const action = ProjectsActions.updateProjectFailure({ error: { message: 'update fail' } });
    const emission = firstValueFrom(facade.updateProjectFailure$);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });
});
