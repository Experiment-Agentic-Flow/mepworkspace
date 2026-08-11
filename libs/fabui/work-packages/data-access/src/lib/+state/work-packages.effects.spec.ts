import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, Subject, firstValueFrom, of, throwError } from 'rxjs';

import { WorkPackagesService } from '../services/work-packages.service';
import * as WorkPackagesActions from './work-packages.actions';
import { WorkPackagesEffects } from './work-packages.effects';

const API_CONTEXTS = {
  getByProject: 'work-packages.work-package-list-by-project',
  getAll: 'work-packages.work-package-list',
  getById: 'work-packages.work-package-get',
  getCreationDefaults: 'work-packages.creation-defaults',
  create: 'work-packages.work-package-create',
  update: 'work-packages.work-package-update',
  delete: 'work-packages.work-package-delete',
} as const;

describe('WorkPackagesEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: WorkPackagesEffects;
  let workPackagesService: {
    getWorkPackagesByProject: jest.Mock;
    getAllWorkPackages: jest.Mock;
    getWorkPackage: jest.Mock;
    getCreationDefaults: jest.Mock;
    createWorkPackage: jest.Mock;
    updateWorkPackage: jest.Mock;
    deleteWorkPackage: jest.Mock;
  };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    workPackagesService = {
      getWorkPackagesByProject: jest.fn(),
      getAllWorkPackages: jest.fn(),
      getWorkPackage: jest.fn(),
      getCreationDefaults: jest.fn(),
      createWorkPackage: jest.fn(),
      updateWorkPackage: jest.fn(),
      deleteWorkPackage: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        WorkPackagesEffects,
        provideMockActions(() => actions$),
        { provide: WorkPackagesService, useValue: workPackagesService },
      ],
    });

    effects = TestBed.inject(WorkPackagesEffects);
  });

  it('should dispatch getWorkPackagesByProjectSuccess when service call succeeds', async () => {
    const response = { data: [{ id: 'wp-1' }], pagination: { pageIndex: 0, pageSize: 10 } };
    workPackagesService.getWorkPackagesByProject.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getWorkPackagesByProject$);
    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );
    const result = await resultPromise;

    expect(result).toEqual(
      WorkPackagesActions.getWorkPackagesByProjectSuccess({
        workPackages: response.data as any,
        pagination: response.pagination as any,
      })
    );
    expect(workPackagesService.getWorkPackagesByProject).toHaveBeenCalledWith(
      'project-001',
      { pagination: { pageNumber: 1, pageSize: 10 } },
      API_CONTEXTS.getByProject
    );
  });

  it('should dispatch getAllWorkPackagesFailure when service call fails', async () => {
    workPackagesService.getAllWorkPackages.mockReturnValue(throwError(() => new Error('failed')));

    const resultPromise = firstValueFrom(effects.getAllWorkPackages$);
    actions$.next(WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getAllWorkPackagesFailure({ error: 'failed' }));
    expect(workPackagesService.getAllWorkPackages).toHaveBeenCalledWith(
      { pagination: { pageNumber: 1, pageSize: 10 } },
      API_CONTEXTS.getAll
    );
  });

  it('should dispatch getAllWorkPackagesFailure when service throws non-Error value', async () => {
    workPackagesService.getAllWorkPackages.mockReturnValue(throwError(() => 'all failed'));

    const resultPromise = firstValueFrom(effects.getAllWorkPackages$);
    actions$.next(WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getAllWorkPackagesFailure({ error: 'all failed' }));
  });

  it('should dispatch getWorkPackagesByProjectFailure when service call fails without an Error instance', async () => {
    workPackagesService.getWorkPackagesByProject.mockReturnValue(throwError(() => 'project failed'));

    const resultPromise = firstValueFrom(effects.getWorkPackagesByProject$);
    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getWorkPackagesByProjectFailure({ error: 'project failed' }));
  });

  it('should cancel an in-flight getWorkPackagesByProject request when a newer action arrives', async () => {
    const firstResponse = { data: [{ id: 'first' }], pagination: { pageIndex: 0, pageSize: 10 } };
    const secondResponse = { data: [{ id: 'second' }], pagination: { pageIndex: 0, pageSize: 10 } };

    const firstRequest$ = new Subject<any>();
    const secondRequest$ = new Subject<any>();
    workPackagesService.getWorkPackagesByProject.mockReturnValueOnce(firstRequest$).mockReturnValueOnce(secondRequest$);

    const resultPromise = firstValueFrom(effects.getWorkPackagesByProject$);

    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );
    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 2, pageSize: 10 } },
      })
    );

    firstRequest$.next(firstResponse as any);
    firstRequest$.complete();
    secondRequest$.next(secondResponse as any);
    secondRequest$.complete();

    const result = await resultPromise;

    expect(result).toEqual(
      WorkPackagesActions.getWorkPackagesByProjectSuccess({
        workPackages: secondResponse.data as any,
        pagination: secondResponse.pagination as any,
      })
    );
    expect(workPackagesService.getWorkPackagesByProject).toHaveBeenCalledTimes(2);
  });

  it('should cancel an in-flight getWorkPackagesByProject request when getAllWorkPackages is dispatched', async () => {
    const byProjectRequest$ = new Subject<any>();
    const allResponse = { data: [{ id: 'all-1' }], pagination: { pageIndex: 0, pageSize: 10 } };
    workPackagesService.getWorkPackagesByProject.mockReturnValue(byProjectRequest$);
    workPackagesService.getAllWorkPackages.mockReturnValue(of(allResponse as any));

    const byProjectResults: Action[] = [];
    effects.getWorkPackagesByProject$.subscribe((action) => byProjectResults.push(action));
    const allResultPromise = firstValueFrom(effects.getAllWorkPackages$);

    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );
    actions$.next(WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } }));

    byProjectRequest$.next({ data: [{ id: 'stale' }], pagination: {} } as any);
    byProjectRequest$.complete();

    const allResult = await allResultPromise;

    expect(allResult).toEqual(
      WorkPackagesActions.getAllWorkPackagesSuccess({
        workPackages: allResponse.data as any,
        pagination: allResponse.pagination as any,
      })
    );
    expect(byProjectResults).toEqual([]);
  });

  it('should cancel an in-flight getAllWorkPackages request when getWorkPackagesByProject is dispatched', async () => {
    const allRequest$ = new Subject<any>();
    const byProjectResponse = { data: [{ id: 'project-1' }], pagination: { pageIndex: 0, pageSize: 10 } };
    workPackagesService.getAllWorkPackages.mockReturnValue(allRequest$);
    workPackagesService.getWorkPackagesByProject.mockReturnValue(of(byProjectResponse as any));

    const allResults: Action[] = [];
    effects.getAllWorkPackages$.subscribe((action) => allResults.push(action));
    const byProjectResultPromise = firstValueFrom(effects.getWorkPackagesByProject$);

    actions$.next(WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } }));
    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );

    allRequest$.next({ data: [{ id: 'stale' }], pagination: {} } as any);
    allRequest$.complete();

    const byProjectResult = await byProjectResultPromise;

    expect(byProjectResult).toEqual(
      WorkPackagesActions.getWorkPackagesByProjectSuccess({
        workPackages: byProjectResponse.data as any,
        pagination: byProjectResponse.pagination as any,
      })
    );
    expect(allResults).toEqual([]);
  });

  it('should dispatch getAllWorkPackagesSuccess with fallback defaults when payload fields are missing', async () => {
    workPackagesService.getAllWorkPackages.mockReturnValue(of({} as any));

    const resultPromise = firstValueFrom(effects.getAllWorkPackages$);
    actions$.next(WorkPackagesActions.getAllWorkPackages({ request: { pagination: { pageNumber: 1, pageSize: 10 } } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getAllWorkPackagesSuccess({ workPackages: [], pagination: {} as any }));
  });

  it('should dispatch getWorkPackagesByProjectSuccess with fallback defaults when payload fields are missing', async () => {
    workPackagesService.getWorkPackagesByProject.mockReturnValue(of({} as any));

    const resultPromise = firstValueFrom(effects.getWorkPackagesByProject$);
    actions$.next(
      WorkPackagesActions.getWorkPackagesByProject({
        projectId: 'project-001',
        request: { pagination: { pageNumber: 1, pageSize: 10 } },
      })
    );
    const result = await resultPromise;

    expect(result).toEqual(
      WorkPackagesActions.getWorkPackagesByProjectSuccess({ workPackages: [], pagination: {} as any })
    );
  });

  it('should dispatch createWorkPackageSuccess when service call succeeds', async () => {
    const workPackage = { id: 'wp-2' };
    workPackagesService.createWorkPackage.mockReturnValue(of(workPackage as any));

    const resultPromise = firstValueFrom(effects.createWorkPackage$);
    actions$.next(WorkPackagesActions.createWorkPackage({ request: { projectId: 'project-001', prefix: 'MEP' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.createWorkPackageSuccess({ workPackage: workPackage as any }));
    expect(workPackagesService.createWorkPackage).toHaveBeenCalledWith(
      { projectId: 'project-001', prefix: 'MEP' },
      API_CONTEXTS.create
    );
  });

  it('should dispatch getWorkPackageSuccess when service call succeeds', async () => {
    const workPackage = { id: 'wp-2' };
    workPackagesService.getWorkPackage.mockReturnValue(of(workPackage as any));

    const resultPromise = firstValueFrom(effects.getWorkPackage$);
    actions$.next(WorkPackagesActions.getWorkPackage({ id: 'wp-2' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getWorkPackageSuccess({ workPackage: workPackage as any }));
    expect(workPackagesService.getWorkPackage).toHaveBeenCalledWith('wp-2', API_CONTEXTS.getById);
  });

  it('should dispatch getWorkPackageFailure when service call fails', async () => {
    workPackagesService.getWorkPackage.mockReturnValue(throwError(() => new Error('get failed')));

    const resultPromise = firstValueFrom(effects.getWorkPackage$);
    actions$.next(WorkPackagesActions.getWorkPackage({ id: 'wp-2' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getWorkPackageFailure({ error: 'get failed' }));
  });

  it('should dispatch getWorkPackageFailure when service throws non-Error value', async () => {
    workPackagesService.getWorkPackage.mockReturnValue(throwError(() => 'get failed raw'));

    const resultPromise = firstValueFrom(effects.getWorkPackage$);
    actions$.next(WorkPackagesActions.getWorkPackage({ id: 'wp-2' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getWorkPackageFailure({ error: 'get failed raw' }));
  });

  it('should dispatch getCreationDefaultsSuccess when service call succeeds', async () => {
    const defaults = { lastPrefix: 'MEP', nextNumber: 10 };
    workPackagesService.getCreationDefaults.mockReturnValue(of(defaults as any));

    const resultPromise = firstValueFrom(effects.getCreationDefaults$);
    actions$.next(WorkPackagesActions.getCreationDefaults({ projectId: 'project-1', prefix: 'MEP' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getCreationDefaultsSuccess({ defaults: defaults as any }));
    expect(workPackagesService.getCreationDefaults).toHaveBeenCalledWith(
      'project-1',
      'MEP',
      API_CONTEXTS.getCreationDefaults
    );
  });

  it('should dispatch getCreationDefaultsFailure when service call fails', async () => {
    workPackagesService.getCreationDefaults.mockReturnValue(throwError(() => 'defaults failed'));

    const resultPromise = firstValueFrom(effects.getCreationDefaults$);
    actions$.next(WorkPackagesActions.getCreationDefaults({ projectId: 'project-1' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getCreationDefaultsFailure({ error: 'defaults failed' }));
  });

  it('should dispatch createWorkPackageFailure when service call fails', async () => {
    workPackagesService.createWorkPackage.mockReturnValue(throwError(() => new Error('create error')));

    const resultPromise = firstValueFrom(effects.createWorkPackage$);
    actions$.next(WorkPackagesActions.createWorkPackage({ request: { projectId: 'project-001', prefix: 'MEP' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.createWorkPackageFailure({ error: 'create error' }));
  });

  it('should dispatch createWorkPackageFailure when service throws non-Error value', async () => {
    workPackagesService.createWorkPackage.mockReturnValue(throwError(() => 'create raw'));

    const resultPromise = firstValueFrom(effects.createWorkPackage$);
    actions$.next(WorkPackagesActions.createWorkPackage({ request: { projectId: 'project-001', prefix: 'MEP' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.createWorkPackageFailure({ error: 'create raw' }));
  });

  it('should dispatch updateWorkPackageFailure when service call fails', async () => {
    workPackagesService.updateWorkPackage.mockReturnValue(throwError(() => new Error('update error')));

    const resultPromise = firstValueFrom(effects.updateWorkPackage$);
    actions$.next(WorkPackagesActions.updateWorkPackage({ id: 'wp-1', request: { description: 'changed' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.updateWorkPackageFailure({ error: 'update error' }));
  });

  it('should dispatch updateWorkPackageFailure when service throws non-Error value', async () => {
    workPackagesService.updateWorkPackage.mockReturnValue(throwError(() => 'update raw'));

    const resultPromise = firstValueFrom(effects.updateWorkPackage$);
    actions$.next(WorkPackagesActions.updateWorkPackage({ id: 'wp-1', request: { description: 'changed' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.updateWorkPackageFailure({ error: 'update raw' }));
  });

  it('should dispatch updateWorkPackageSuccess when service call succeeds', async () => {
    const workPackage = { id: 'wp-1', description: 'changed' };
    workPackagesService.updateWorkPackage.mockReturnValue(of(workPackage as any));

    const resultPromise = firstValueFrom(effects.updateWorkPackage$);
    actions$.next(WorkPackagesActions.updateWorkPackage({ id: 'wp-1', request: { description: 'changed' } }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.updateWorkPackageSuccess({ workPackage: workPackage as any }));
    expect(workPackagesService.updateWorkPackage).toHaveBeenCalledWith(
      'wp-1',
      { description: 'changed' },
      API_CONTEXTS.update
    );
  });

  it('should dispatch deleteWorkPackageSuccess when service call succeeds', async () => {
    workPackagesService.deleteWorkPackage.mockReturnValue(of(void 0));

    const resultPromise = firstValueFrom(effects.deleteWorkPackage$);
    actions$.next(WorkPackagesActions.deleteWorkPackage({ id: 'wp-3' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.deleteWorkPackageSuccess({ id: 'wp-3' }));
    expect(workPackagesService.deleteWorkPackage).toHaveBeenCalledWith('wp-3', API_CONTEXTS.delete);
  });

  it('should dispatch deleteWorkPackageFailure when service call fails', async () => {
    workPackagesService.deleteWorkPackage.mockReturnValue(throwError(() => 'delete failed'));

    const resultPromise = firstValueFrom(effects.deleteWorkPackage$);
    actions$.next(WorkPackagesActions.deleteWorkPackage({ id: 'wp-3' }));
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.deleteWorkPackageFailure({ error: 'delete failed' }));
  });

  it('should pass explicit apiMessagesContext when provided by action', async () => {
    const workPackage = { id: 'wp-1' };
    workPackagesService.getWorkPackage.mockReturnValue(of(workPackage as any));

    const resultPromise = firstValueFrom(effects.getWorkPackage$);
    actions$.next(
      WorkPackagesActions.getWorkPackage({
        id: 'wp-1',
        apiMessagesContext: 'custom.work-package.get',
      })
    );
    const result = await resultPromise;

    expect(result).toEqual(WorkPackagesActions.getWorkPackageSuccess({ workPackage: workPackage as any }));
    expect(workPackagesService.getWorkPackage).toHaveBeenCalledWith('wp-1', 'custom.work-package.get');
  });
});
