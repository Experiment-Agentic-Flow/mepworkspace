import { TestBed } from '@angular/core/testing';
import { Project } from '@hcworkspace/fabui/projects/model';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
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
            { selector: projectsQuery.getLatestProjectColor, value: '#2E7D32' },
            { selector: projectsQuery.getTotalProjectCount, value: 10 },
            { selector: projectsQuery.getTotalActiveProjects, value: 4 },
            { selector: projectsQuery.getTotalAvgCompletion, value: 55 },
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
    await expect(firstValueFrom(facade.latestProjectColor$)).resolves.toBe('#2E7D32');
    await expect(firstValueFrom(facade.totalProjectCount$)).resolves.toBe(10);
    await expect(firstValueFrom(facade.totalActiveProjects$)).resolves.toBe(4);
    await expect(firstValueFrom(facade.totalAvgCompletion$)).resolves.toBe(55);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });

  it('should dispatch getLatestProjectColor with apiMessagesContext when provided', () => {
    facade.getLatestProjectColor('wizard-basics');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.getLatestProjectColor({ apiMessagesContext: 'wizard-basics' })
    );
  });

  it('should dispatch getLatestProjectColor without apiMessagesContext when not provided', () => {
    facade.getLatestProjectColor();
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getLatestProjectColor({}));
  });

  it('should dispatch getProjects with request payload', () => {
    const request = { pagination: { type: 'offset', pageIndex: 1, pageSize: 50 } } as any;
    facade.getProjects(request, 'projects-list');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.getProjects({ request, apiMessagesContext: 'projects-list' })
    );
  });

  it('should dispatch getTCProjects with apiMessagesContext when provided', () => {
    facade.getTCProjects('tc-projects-list');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.getTCProjects({ apiMessagesContext: 'tc-projects-list' })
    );
  });

  it('should dispatch getTCProjects without apiMessagesContext when not provided', () => {
    facade.getTCProjects();
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getTCProjects({}));
  });

  it('should dispatch getProjectById with apiMessagesContext when provided', () => {
    facade.getProjectById('project-123', 'project-detail');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.getProjectById({ id: 'project-123', apiMessagesContext: 'project-detail' })
    );
  });

  it('should dispatch getProjectById without apiMessagesContext when not provided', () => {
    facade.getProjectById('project-456');
    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProjectById({ id: 'project-456' }));
  });

  it('should dispatch createProject action', () => {
    const project = {
      name: 'Create Project',
      description: 'Create Description',
      status: 'pending',
      priority: 'medium',
      materialType: 'steel',
      projectType: 'HVAC',
      startDate: iso,
    };
    facade.createProject(project, 'project-create');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.createProject({ project, apiMessagesContext: 'project-create' })
    );
  });

  it('should dispatch updateProject action', () => {
    const project = {
      name: 'Update Project',
      description: 'Update Description',
      status: 'in-progress',
      priority: 'high',
      materialType: 'steel',
      startDate: iso,
    };
    facade.updateProject('project-1', project, 'project-update');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.updateProject({ id: 'project-1', project, apiMessagesContext: 'project-update' })
    );
  });

  it('should dispatch deleteProject action', () => {
    facade.deleteProject('delete-1', 'project-delete');
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.deleteProject({ id: 'delete-1', apiMessagesContext: 'project-delete' })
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

  it('should emit updateProjectSuccess$ when action is observed', async () => {
    const action = ProjectsActions.updateProjectSuccess({ project: createProject({ id: 'updated' }) });
    const emission = firstValueFrom(facade.updateProjectSuccess$ as unknown as any);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });

  it('should emit updateProjectFailure$ when action is observed', async () => {
    const action = ProjectsActions.updateProjectFailure({ error: { message: 'update failed' } });
    const emission = firstValueFrom(facade.updateProjectFailure$ as unknown as any);
    actionsSubject.next(action);
    await expect(emission).resolves.toEqual(action);
  });
});
