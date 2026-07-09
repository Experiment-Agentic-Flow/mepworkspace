import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, firstValueFrom, of, throwError, toArray } from 'rxjs';
import { take } from 'rxjs/operators';
import { IAssembly, IAssemblyCreationDefaults } from '@hcworkspace/fabui/assemblies/models';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { AssembliesService } from '../services/assemblies.service';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';

const mockAssembly: IAssembly = {
  id: 'asm-1',
  prefix: 'A',
  number: 1,
  name: 'A-1',
  version: 0,
  source: 'user',
  color: '#ff0000',
  status: 'none',
  domain: null,
  parts: [],
  reviewRequired: false,
  partCount: 0,
  workPackage: null,
  project: { id: 'proj-1', name: 'Test Project', color: '#000000' },
  createInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  updateInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
};

const mockDefaults: IAssemblyCreationDefaults = { prefix: 'A', nextNumber: 2 };

describe('AssembliesEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: AssembliesEffects;
  let assembliesService: {
    searchAssemblies: jest.Mock;
    getAssembly: jest.Mock;
    getCreationDefaults: jest.Mock;
    createAssembly: jest.Mock;
    patchAssembly: jest.Mock;
    deleteAssembly: jest.Mock;
  };
  let webStorageService: { get: jest.Mock; set: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    assembliesService = {
      searchAssemblies: jest.fn(),
      getAssembly: jest.fn(),
      getCreationDefaults: jest.fn(),
      createAssembly: jest.fn(),
      patchAssembly: jest.fn(),
      deleteAssembly: jest.fn(),
    };

    webStorageService = {
      get: jest.fn().mockReturnValue(undefined),
      set: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AssembliesEffects,
        provideMockActions(() => actions$),
        { provide: AssembliesService, useValue: assembliesService },
        { provide: WebStorageService, useValue: webStorageService },
      ],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  // â”€â”€â”€ loadAssemblies$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch loadAssembliesSuccess on service success', async () => {
    assembliesService.searchAssemblies.mockReturnValue(
      of({ data: [mockAssembly], pagination: { pageIndex: 0, pageSize: 10, totalItems: 1 } })
    );

    actions$.next(
      AssembliesActions.loadAssemblies({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
    );

    const result = await firstValueFrom(effects.loadAssemblies$);
    expect(result).toEqual(
      AssembliesActions.loadAssembliesSuccess({
        assemblies: [mockAssembly],
        pagination: { pageIndex: 0, pageSize: 10, totalItems: 1 },
      })
    );
  });

  it('should dispatch loadAssembliesFailure on service error', async () => {
    assembliesService.searchAssemblies.mockReturnValue(throwError(() => new Error('Network error')));

    actions$.next(
      AssembliesActions.loadAssemblies({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
    );

    const result = await firstValueFrom(effects.loadAssemblies$);
    expect(result).toEqual(AssembliesActions.loadAssembliesFailure({ error: 'Network error' }));
  });

  it('should default to empty arrays when response data/pagination are missing', async () => {
    assembliesService.searchAssemblies.mockReturnValue(of({} as any));

    actions$.next(
      AssembliesActions.loadAssemblies({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
    );

    const result = await firstValueFrom(effects.loadAssemblies$) as ReturnType<typeof AssembliesActions.loadAssembliesSuccess>;
    expect(result.assemblies).toEqual([]);
    expect(result.pagination).toEqual({});
  });

  it('should use provided apiMessagesContext in loadAssemblies$', async () => {
    assembliesService.searchAssemblies.mockReturnValue(
      of({ data: [], pagination: {} })
    );

    actions$.next(
      AssembliesActions.loadAssemblies({
        request: { pagination: { pageIndex: 0, pageSize: 10 } },
        apiMessagesContext: 'custom-ctx',
      })
    );

    await firstValueFrom(effects.loadAssemblies$);
    expect(assembliesService.searchAssemblies).toHaveBeenCalledWith(
      expect.any(Object),
      'custom-ctx'
    );
  });

  // â”€â”€â”€ getAssembly$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch getAssemblySuccess on service success', async () => {
    assembliesService.getAssembly.mockReturnValue(of(mockAssembly));

    actions$.next(AssembliesActions.getAssembly({ id: 'asm-1' }));

    const result = await firstValueFrom(effects.getAssembly$);
    expect(result).toEqual(AssembliesActions.getAssemblySuccess({ assembly: mockAssembly }));
  });

  it('should dispatch getAssemblyFailure on service error', async () => {
    assembliesService.getAssembly.mockReturnValue(throwError(() => new Error('Not found')));

    actions$.next(AssembliesActions.getAssembly({ id: 'asm-1' }));

    const result = await firstValueFrom(effects.getAssembly$);
    expect(result).toEqual(AssembliesActions.getAssemblyFailure({ error: 'Not found' }));
  });

  // â”€â”€â”€ getCreationDefaults$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch getCreationDefaultsSuccess on service success', async () => {
    assembliesService.getCreationDefaults.mockReturnValue(of(mockDefaults));

    actions$.next(AssembliesActions.getCreationDefaults({ projectId: 'proj-1' }));

    const result = await firstValueFrom(effects.getCreationDefaults$);
    expect(result).toEqual(AssembliesActions.getCreationDefaultsSuccess({ defaults: mockDefaults }));
  });

  it('should dispatch getCreationDefaultsFailure on service error', async () => {
    assembliesService.getCreationDefaults.mockReturnValue(throwError(() => new Error('Service down')));

    actions$.next(AssembliesActions.getCreationDefaults({ projectId: 'proj-1' }));

    const result = await firstValueFrom(effects.getCreationDefaults$);
    expect(result).toEqual(AssembliesActions.getCreationDefaultsFailure({ error: 'Service down' }));
  });

  // â”€â”€â”€ createAssembly$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch createAssemblySuccess on service success', async () => {
    assembliesService.createAssembly.mockReturnValue(of(mockAssembly));

    actions$.next(
      AssembliesActions.createAssembly({
        request: { projectId: 'proj-1', prefix: 'A', parts: [], color: '#ff0000' },
      })
    );

    const result = await firstValueFrom(effects.createAssembly$);
    expect(result).toEqual(AssembliesActions.createAssemblySuccess({ assembly: mockAssembly }));
  });

  it('should dispatch createAssemblyFailure on service error', async () => {
    assembliesService.createAssembly.mockReturnValue(throwError(() => new Error('Conflict')));

    actions$.next(
      AssembliesActions.createAssembly({
        request: { projectId: 'proj-1', prefix: 'A', parts: [], color: '#ff0000' },
      })
    );

    const result = await firstValueFrom(effects.createAssembly$);
    expect(result).toEqual(AssembliesActions.createAssemblyFailure({ error: 'Conflict' }));
  });

  // â”€â”€â”€ updateAssembly$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch updateAssemblySuccess on service success', async () => {
    const updated = { ...mockAssembly, color: '#00ff00' };
    assembliesService.patchAssembly.mockReturnValue(of(updated));

    actions$.next(
      AssembliesActions.updateAssembly({
        id: 'asm-1',
        request: { operations: [{ op: 'replace', path: '/color', value: '#00ff00' }] },
      })
    );

    const result = await firstValueFrom(effects.updateAssembly$);
    expect(result).toEqual(AssembliesActions.updateAssemblySuccess({ assembly: updated }));
  });

  it('should dispatch updateAssemblyFailure on service error', async () => {
    assembliesService.patchAssembly.mockReturnValue(throwError(() => new Error('Patch failed')));

    actions$.next(
      AssembliesActions.updateAssembly({
        id: 'asm-1',
        request: { operations: [{ op: 'replace', path: '/color', value: '#00ff00' }] },
      })
    );

    const result = await firstValueFrom(effects.updateAssembly$);
    expect(result).toEqual(AssembliesActions.updateAssemblyFailure({ error: 'Patch failed' }));
  });

  // â”€â”€â”€ deleteAssembly$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch deleteAssemblySuccess on service success', async () => {
    assembliesService.deleteAssembly.mockReturnValue(of(undefined));

    actions$.next(AssembliesActions.deleteAssembly({ id: 'asm-1' }));

    const result = await firstValueFrom(effects.deleteAssembly$);
    expect(result).toEqual(AssembliesActions.deleteAssemblySuccess({ id: 'asm-1' }));
  });

  it('should dispatch deleteAssemblyFailure on service error', async () => {
    assembliesService.deleteAssembly.mockReturnValue(throwError(() => new Error('Delete failed')));

    actions$.next(AssembliesActions.deleteAssembly({ id: 'asm-1' }));

    const result = await firstValueFrom(effects.deleteAssembly$);
    expect(result).toEqual(AssembliesActions.deleteAssemblyFailure({ error: 'Delete failed' }));
  });

  // â”€â”€â”€ initAssembliesSettings$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should dispatch setColorizeEnabled, setTagsEnabled, setSelectionMode with defaults when nothing stored', async () => {
    webStorageService.get.mockReturnValue(undefined);

    const results = await firstValueFrom(effects.initAssembliesSettings$.pipe(take(3), toArray()));

    expect(results).toContainEqual(AssembliesActions.setColorizeEnabled({ enabled: false }));
    expect(results).toContainEqual(AssembliesActions.setTagsEnabled({ enabled: false }));
    expect(results).toContainEqual(AssembliesActions.setSelectionMode({ mode: 'assemblies' }));
  });

  it('should hydrate persisted settings from WebStorageService', async () => {
    webStorageService.get.mockImplementation((ctx: { key: string }) => {
      if (ctx.key === 'fabui.assemblies.colorizeEnabled') return true;
      if (ctx.key === 'fabui.assemblies.tagsEnabled') return true;
      if (ctx.key === 'fabui.assemblies.selectionMode') return 'parts';
      return undefined;
    });

    const results = await firstValueFrom(effects.initAssembliesSettings$.pipe(take(3), toArray()));

    expect(results).toContainEqual(AssembliesActions.setColorizeEnabled({ enabled: true }));
    expect(results).toContainEqual(AssembliesActions.setTagsEnabled({ enabled: true }));
    expect(results).toContainEqual(AssembliesActions.setSelectionMode({ mode: 'parts' }));
  });

  // â”€â”€â”€ persistSettings$ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should write colorizeEnabled to WebStorageService', async () => {
    actions$.next(AssembliesActions.setColorizeEnabled({ enabled: true }));
    await firstValueFrom(effects.persistSettings$);
    expect(webStorageService.set).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'fabui.assemblies.colorizeEnabled' }),
      true
    );
  });

  it('should write tagsEnabled to WebStorageService', async () => {
    actions$.next(AssembliesActions.setTagsEnabled({ enabled: true }));
    await firstValueFrom(effects.persistSettings$);
    expect(webStorageService.set).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'fabui.assemblies.tagsEnabled' }),
      true
    );
  });

  it('should write selectionMode to WebStorageService', async () => {
    actions$.next(AssembliesActions.setSelectionMode({ mode: 'parts' }));
    await firstValueFrom(effects.persistSettings$);
    expect(webStorageService.set).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'fabui.assemblies.selectionMode' }),
      'parts'
    );
  });
});
