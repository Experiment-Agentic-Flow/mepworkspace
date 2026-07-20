import { describe, expect, it } from '@jest/globals';
import * as WorkPackagesActions from './work-packages.actions';
import { WorkPackagesState, initialState, workPackagesReducer } from './work-packages.reducer';

type WorkPackageItem = WorkPackagesState['workPackages'][number];

const createWorkPackage = (overrides: Partial<WorkPackageItem> = {}): WorkPackageItem => ({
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

describe('workPackagesReducer', () => {
  it('should return the initial state when action is unknown', () => {
    const action = { type: 'Unknown' } as any;
    const state = workPackagesReducer(initialState, action);
    expect(state).toBe(initialState);
  });

  it('should set loading true on getWorkPackagesByProject', () => {
    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set list and pagination on getWorkPackagesByProjectSuccess', () => {
    const workPackages = [createWorkPackage()];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1, totalPages: 1 };

    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.getWorkPackagesByProjectSuccess({ workPackages, pagination })
    );

    expect(state.workPackages).toEqual(workPackages);
    expect(state.pagination).toEqual(pagination);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set error on getAllWorkPackagesFailure', () => {
    const state = workPackagesReducer(initialState, WorkPackagesActions.getAllWorkPackagesFailure({ error: 'failed' }));

    expect(state.loading).toBe(false);
    expect(state.error).toBe('failed');
  });

  it('should handle the getAllWorkPackages loading and success states', () => {
    const loadingState = workPackagesReducer(
      initialState,
      WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } })
    );
    const workPackages = [createWorkPackage({ id: 'wp-all' })];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1, totalPages: 1 };
    const successState = workPackagesReducer(
      loadingState,
      WorkPackagesActions.getAllWorkPackagesSuccess({ workPackages, pagination })
    );

    expect(loadingState.loading).toBe(true);
    expect(loadingState.error).toBeNull();
    expect(successState.workPackages).toEqual(workPackages);
    expect(successState.pagination).toEqual(pagination);
    expect(successState.loading).toBe(false);
  });

  it('should set error on getWorkPackagesByProjectFailure', () => {
    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.getWorkPackagesByProjectFailure({ error: 'query failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('query failed');
  });
  it('should handle getWorkPackage lifecycle', () => {
    const loadingState = workPackagesReducer(initialState, WorkPackagesActions.getWorkPackage({ id: 'wp-1' }));
    const loaded = createWorkPackage({ id: 'wp-1', name: 'MEP-100' });
    const successState = workPackagesReducer(
      loadingState,
      WorkPackagesActions.getWorkPackageSuccess({ workPackage: loaded })
    );
    const failureState = workPackagesReducer(
      successState,
      WorkPackagesActions.getWorkPackageFailure({ error: 'single failed' })
    );

    expect(loadingState.loading).toBe(true);
    expect(loadingState.error).toBeNull();
    expect(successState.workPackages).toEqual([loaded]);
    expect(successState.loading).toBe(false);
    expect(failureState.error).toBe('single failed');
  });

  it('should upsert existing item on getWorkPackageSuccess', () => {
    const existing = createWorkPackage({ id: 'wp-1', name: 'MEP-100' });
    const updated = createWorkPackage({ id: 'wp-1', name: 'MEP-101', number: 101 });
    const populated: WorkPackagesState = { ...initialState, workPackages: [existing] };

    const state = workPackagesReducer(populated, WorkPackagesActions.getWorkPackageSuccess({ workPackage: updated }));

    expect(state.workPackages).toEqual([updated]);
  });

  it('should handle getCreationDefaults lifecycle', () => {
    const loadingState = workPackagesReducer(
      initialState,
      WorkPackagesActions.getCreationDefaults({ projectId: 'project-001', prefix: 'MEP' })
    );
    const successState = workPackagesReducer(
      loadingState,
      WorkPackagesActions.getCreationDefaultsSuccess({ defaults: { lastPrefix: 'MEP', nextNumber: 102 } })
    );
    const failureState = workPackagesReducer(
      successState,
      WorkPackagesActions.getCreationDefaultsFailure({ error: 'defaults failed' })
    );

    expect(loadingState.loading).toBe(true);
    expect(successState.loading).toBe(false);
    expect(successState.error).toBeNull();
    expect(failureState.error).toBe('defaults failed');
  });

  it('should clear previous create success when starting a create mutation', () => {
    const populated: WorkPackagesState = {
      ...initialState,
      createSuccess: createWorkPackage({ id: 'wp-existing' }),
      error: 'stale error',
    };

    const state = workPackagesReducer(
      populated,
      WorkPackagesActions.createWorkPackage({ request: { projectId: 'project-001', prefix: 'MEP' } })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.createSuccess).toBeNull();
  });

  it('should append created item and set createSuccess on createWorkPackageSuccess', () => {
    const workPackage = createWorkPackage({ id: 'wp-created' });

    const state = workPackagesReducer(initialState, WorkPackagesActions.createWorkPackageSuccess({ workPackage }));

    expect(state.workPackages).toEqual([workPackage]);
    expect(state.createSuccess).toEqual(workPackage);
    expect(state.loading).toBe(false);
  });

  it('should set error on createWorkPackageFailure', () => {
    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.createWorkPackageFailure({ error: 'create failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('create failed');
  });

  it('should clear previous update success when starting an update mutation', () => {
    const populated: WorkPackagesState = {
      ...initialState,
      updateSuccess: createWorkPackage({ id: 'wp-existing' }),
      error: 'stale error',
    };

    const state = workPackagesReducer(
      populated,
      WorkPackagesActions.updateWorkPackage({ id: 'wp-existing', request: { description: 'next' } })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.updateSuccess).toBeNull();
  });

  it('should update existing item and set updateSuccess on updateWorkPackageSuccess', () => {
    const existing = createWorkPackage({ id: 'wp-1', name: 'MEP-100' });
    const updated = createWorkPackage({ id: 'wp-1', name: 'MEP-101', number: 101 });
    const populated: WorkPackagesState = { ...initialState, workPackages: [existing] };

    const state = workPackagesReducer(
      populated,
      WorkPackagesActions.updateWorkPackageSuccess({ workPackage: updated })
    );

    expect(state.workPackages).toEqual([updated]);
    expect(state.updateSuccess).toEqual(updated);
    expect(state.loading).toBe(false);
  });

  it('should set error on updateWorkPackageFailure', () => {
    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.updateWorkPackageFailure({ error: 'update failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('update failed');
  });

  it('should clear previous delete success when starting a delete mutation', () => {
    const populated: WorkPackagesState = {
      ...initialState,
      deleteSuccess: 'wp-existing',
      error: 'stale error',
    };

    const state = workPackagesReducer(populated, WorkPackagesActions.deleteWorkPackage({ id: 'wp-existing' }));

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.deleteSuccess).toBeNull();
  });

  it('should remove item and set deleteSuccess on deleteWorkPackageSuccess', () => {
    const populated: WorkPackagesState = {
      ...initialState,
      workPackages: [createWorkPackage({ id: 'wp-1' }), createWorkPackage({ id: 'wp-2' })],
    };

    const state = workPackagesReducer(populated, WorkPackagesActions.deleteWorkPackageSuccess({ id: 'wp-1' }));

    expect(state.workPackages.map((wp) => wp.id)).toEqual(['wp-2']);
    expect(state.deleteSuccess).toBe('wp-1');
    expect(state.loading).toBe(false);
  });

  it('should set error on deleteWorkPackageFailure', () => {
    const state = workPackagesReducer(
      initialState,
      WorkPackagesActions.deleteWorkPackageFailure({ error: 'delete failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('delete failed');
  });

  it('should reset mutation state and clear error on resetWorkPackageMutationState', () => {
    const populated: WorkPackagesState = {
      ...initialState,
      createSuccess: createWorkPackage({ id: 'wp-create' }),
      updateSuccess: createWorkPackage({ id: 'wp-update' }),
      deleteSuccess: 'wp-delete',
      error: 'some error',
    };

    const state = workPackagesReducer(populated, WorkPackagesActions.resetWorkPackageMutationState());

    expect(state.createSuccess).toBeNull();
    expect(state.updateSuccess).toBeNull();
    expect(state.deleteSuccess).toBeNull();
    expect(state.error).toBeNull();
  });
});
