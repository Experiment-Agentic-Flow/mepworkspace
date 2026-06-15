import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';

import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import * as WorkPackagesActions from './work-packages.actions';
import { WorkPackagesFacade } from './work-packages.facade';
import { WORK_PACKAGES_FEATURE_KEY } from './work-packages.reducer';

const createWorkPackage = (overrides: Partial<IWorkPackage> = {}): IWorkPackage => ({
  id: 'wp-1',
  prefix: 'MEP',
  number: 100,
  name: 'MEP-100',
  project: { id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' },
  description: 'Test package',
  status: 'Draft',
  workshop: null,
  dueDate: null,
  vdcDueDate: null,
  fabricationStartDate: null,
  tags: [],
  createdAt: '2026-04-01T00:00:00.000Z',
  updatedAt: '2026-04-01T00:00:00.000Z',
  ...overrides,
});

describe('WorkPackagesFacade', () => {
  let facade: WorkPackagesFacade;
  let store: MockStore;
  let actionsSubject: Subject<Action>;

  beforeEach(() => {
    actionsSubject = new Subject<Action>();

    TestBed.configureTestingModule({
      providers: [
        WorkPackagesFacade,
        provideMockStore({
          initialState: {
            [WORK_PACKAGES_FEATURE_KEY]: {
              workPackages: [
                createWorkPackage({ id: 'wp-1', status: 'Complete' }),
                createWorkPackage({ id: 'wp-2', status: 'In Progress', number: 101, name: 'MEP-101' }),
              ],
              loading: false,
              error: null,
              createSuccess: null,
              updateSuccess: null,
              deleteSuccess: null,
              pagination: { pageIndex: 0, pageSize: 10, totalItems: 2, totalPages: 1 },
            },
          },
        }),
        { provide: Actions, useValue: new Actions(actionsSubject) },
      ],
    });

    facade = TestBed.inject(WorkPackagesFacade);
    store = TestBed.inject(Store) as MockStore;
    jest.spyOn(store, 'dispatch');
  });

  it('should expose selector-driven observables', async () => {
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
    await expect(firstValueFrom(facade.workPackages$)).resolves.toHaveLength(2);
    await expect(firstValueFrom(facade.pagination$)).resolves.toEqual({
      pageIndex: 0,
      pageSize: 10,
      totalItems: 2,
      totalPages: 1,
    });
  });

  it('should dispatch query and mutation actions', () => {
    const search = { pagination: { pageNumber: 1, pageSize: 10 } };

    facade.getWorkPackagesByProject('project-001', search);
    facade.getAllWorkPackages(search);
    facade.getWorkPackage('wp-1');
    facade.getCreationDefaults('project-001', 'MEP');
    facade.createWorkPackage({ projectId: 'project-001', prefix: 'MEP' });
    facade.updateWorkPackage('wp-1', { description: 'updated' });
    facade.deleteWorkPackage('wp-1');
    facade.resetMutationState();

    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getWorkPackagesByProject({ projectId: 'project-001', request: search })
    );
    expect(store.dispatch).toHaveBeenCalledWith(WorkPackagesActions.getAllWorkPackages({ request: search }));
    expect(store.dispatch).toHaveBeenCalledWith(WorkPackagesActions.getWorkPackage({ id: 'wp-1' }));
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getCreationDefaults({ projectId: 'project-001', prefix: 'MEP' })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.createWorkPackage({ request: { projectId: 'project-001', prefix: 'MEP' } })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.updateWorkPackage({ id: 'wp-1', request: { description: 'updated' } })
    );
    expect(store.dispatch).toHaveBeenCalledWith(WorkPackagesActions.deleteWorkPackage({ id: 'wp-1' }));
    expect(store.dispatch).toHaveBeenCalledWith(WorkPackagesActions.resetWorkPackageMutationState());
  });

  it('should dispatch actions with explicit apiMessagesContext when provided', () => {
    const search = { pagination: { pageNumber: 1, pageSize: 10 } };

    facade.getWorkPackagesByProject('project-001', search, 'work-packages.work-package-list-by-project');
    facade.getAllWorkPackages(search, 'work-packages.work-package-list');
    facade.getWorkPackage('wp-1', 'work-packages.work-package-get');
    facade.getCreationDefaults('project-001', 'MEP', 'work-packages.creation-defaults');
    facade.createWorkPackage({ projectId: 'project-001', prefix: 'MEP' }, 'work-packages.work-package-create');
    facade.updateWorkPackage('wp-1', { description: 'updated' }, 'work-packages.work-package-update');
    facade.deleteWorkPackage('wp-1', 'work-packages.work-package-delete');

    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: search,
        apiMessagesContext: 'work-packages.work-package-list-by-project',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getAllWorkPackages({
        request: search,
        apiMessagesContext: 'work-packages.work-package-list',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getWorkPackage({
        id: 'wp-1',
        apiMessagesContext: 'work-packages.work-package-get',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.getCreationDefaults({
        projectId: 'project-001',
        prefix: 'MEP',
        apiMessagesContext: 'work-packages.creation-defaults',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.createWorkPackage({
        request: { projectId: 'project-001', prefix: 'MEP' },
        apiMessagesContext: 'work-packages.work-package-create',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.updateWorkPackage({
        id: 'wp-1',
        request: { description: 'updated' },
        apiMessagesContext: 'work-packages.work-package-update',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      WorkPackagesActions.deleteWorkPackage({
        id: 'wp-1',
        apiMessagesContext: 'work-packages.work-package-delete',
      })
    );
  });

  it('should expose parameterized selector helpers', async () => {
    await expect(firstValueFrom(facade.selectWorkPackageById('wp-1'))).resolves.toEqual(
      expect.objectContaining({ id: 'wp-1' })
    );
    await expect(firstValueFrom(facade.selectLastUsedPrefixForProject('project-001'))).resolves.toBe('MEP');
    await expect(firstValueFrom(facade.selectTotalWorkPackagesForProject('project-001'))).resolves.toBe(2);
    await expect(firstValueFrom(facade.selectCompletedWorkPackagesForProject('project-001'))).resolves.toBe(1);
    await expect(firstValueFrom(facade.selectInProgressWorkPackagesForProject('project-001'))).resolves.toBe(1);
  });

  it('should emit action-based success/failure streams', async () => {
    const success = WorkPackagesActions.createWorkPackageSuccess({ workPackage: createWorkPackage({ id: 'wp-s' }) });
    const failure = WorkPackagesActions.deleteWorkPackageFailure({ error: 'failed' });

    const successPromise = firstValueFrom(facade.createWorkPackageSuccess$ as unknown as any);
    const failurePromise = firstValueFrom(facade.deleteWorkPackageFailure$ as unknown as any);

    actionsSubject.next(success);
    actionsSubject.next(failure);

    await expect(successPromise).resolves.toEqual(success);
    await expect(failurePromise).resolves.toEqual(failure);
  });

  it('should emit getWorkPackage and getCreationDefaults action streams', async () => {
    const workPackageSuccess = WorkPackagesActions.getWorkPackageSuccess({
      workPackage: createWorkPackage({ id: 'wp-single' }),
    });
    const defaultsFailure = WorkPackagesActions.getCreationDefaultsFailure({ error: 'defaults failed' });

    const workPackageSuccessPromise = firstValueFrom(facade.getWorkPackageSuccess$ as unknown as any);
    const defaultsFailurePromise = firstValueFrom(facade.getCreationDefaultsFailure$ as unknown as any);

    actionsSubject.next(workPackageSuccess);
    actionsSubject.next(defaultsFailure);

    await expect(workPackageSuccessPromise).resolves.toEqual(workPackageSuccess);
    await expect(defaultsFailurePromise).resolves.toEqual(defaultsFailure);
  });
});
