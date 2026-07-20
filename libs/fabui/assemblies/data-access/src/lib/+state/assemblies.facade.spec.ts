import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';
import { IAssembly } from '@hcworkspace/fabui/assemblies/models';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { ASSEMBLIES_FEATURE_KEY, initialState } from './assemblies.reducer';

const createAssembly = (overrides: Partial<IAssembly> = {}): IAssembly => ({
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
  ...overrides,
});

describe('AssembliesFacade', () => {
  let facade: AssembliesFacade;
  let store: MockStore;
  let actionsSubject: Subject<Action>;

  beforeEach(() => {
    actionsSubject = new Subject<Action>();

    TestBed.configureTestingModule({
      providers: [
        AssembliesFacade,
        provideMockStore({
          initialState: {
            [ASSEMBLIES_FEATURE_KEY]: {
              ...initialState,
              assemblies: [createAssembly({ id: 'asm-1' }), createAssembly({ id: 'asm-2' })],
              loading: false,
              error: null,
              pagination: { pageIndex: 0, pageSize: 10, totalItems: 2 },
            },
          },
        }),
        { provide: Actions, useValue: new Actions(actionsSubject) },
      ],
    });

    facade = TestBed.inject(AssembliesFacade);
    store = TestBed.inject(Store) as MockStore;
    jest.spyOn(store, 'dispatch');
  });

  it('should expose selector-driven observables', async () => {
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
    await expect(firstValueFrom(facade.assemblies$)).resolves.toHaveLength(2);
    await expect(firstValueFrom(facade.isCreationMode$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.selectionMode$)).resolves.toBe('assemblies');
  });

  it('should dispatch loadAssemblies', () => {
    const request = { pagination: { pageIndex: 0, pageSize: 10 } };
    facade.loadAssemblies(request);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblies({ request }));
  });

  it('should include apiMessagesContext in loadAssemblies when provided', () => {
    const request = { pagination: { pageIndex: 0, pageSize: 10 } };
    facade.loadAssemblies(request, 'ctx');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.loadAssemblies({ request, apiMessagesContext: 'ctx' })
    );
  });

  it('should dispatch getAssembly', () => {
    facade.getAssembly('asm-1');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.getAssembly({ id: 'asm-1' }));
  });

  it('should include apiMessagesContext in getAssembly when provided', () => {
    facade.getAssembly('asm-1', 'ctx');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.getAssembly({ id: 'asm-1', apiMessagesContext: 'ctx' })
    );
  });

  it('should dispatch getCreationDefaults', () => {
    facade.getCreationDefaults('proj-1', 'A');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.getCreationDefaults({ projectId: 'proj-1', prefix: 'A' })
    );
  });

  it('should dispatch createAssembly', () => {
    const request = { projectId: 'proj-1', prefix: 'A', parts: [], color: '#ff0000' };
    facade.createAssembly(request);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.createAssembly({ request }));
  });

  it('should include apiMessagesContext in createAssembly when provided', () => {
    const request = { projectId: 'proj-1', prefix: 'A', parts: [], color: '#ff0000' };
    facade.createAssembly(request, 'ctx');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.createAssembly({ request, apiMessagesContext: 'ctx' })
    );
  });

  it('should dispatch updateAssembly', () => {
    const request = { operations: [{ op: 'replace' as const, path: '/color', value: '#blue' }] };
    facade.updateAssembly('asm-1', request);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.updateAssembly({ id: 'asm-1', request }));
  });

  it('should include apiMessagesContext in updateAssembly when provided', () => {
    const request = { operations: [{ op: 'replace' as const, path: '/color', value: '#blue' }] };
    facade.updateAssembly('asm-1', request, 'ctx');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.updateAssembly({ id: 'asm-1', request, apiMessagesContext: 'ctx' })
    );
  });

  it('should dispatch deleteAssembly', () => {
    facade.deleteAssembly('asm-1');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssembly({ id: 'asm-1' }));
  });

  it('should include apiMessagesContext in deleteAssembly when provided', () => {
    facade.deleteAssembly('asm-1', 'ctx');
    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.deleteAssembly({ id: 'asm-1', apiMessagesContext: 'ctx' })
    );
  });

  it('should dispatch enterCreationMode and exitCreationMode', () => {
    facade.enterCreationMode();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.enterCreationMode());

    facade.exitCreationMode();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.exitCreationMode());
  });

  it('should dispatch enterEditMode and exitEditMode', () => {
    facade.enterEditMode('asm-5');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.enterEditMode({ assemblyId: 'asm-5' }));

    facade.exitEditMode();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.exitEditMode());
  });

  it('should dispatch selection actions', () => {
    facade.setSelectedParts(['p1', 'p2']);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setSelectedParts({ partIds: ['p1', 'p2'] }));

    facade.addToSelection('p3');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addToSelection({ partId: 'p3' }));

    facade.removeFromSelection('p1');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.removeFromSelection({ partId: 'p1' }));

    facade.clearSelection();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.clearSelection());
  });

  it('should dispatch viewer actions', () => {
    facade.setActiveAssembly('asm-3');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setActiveAssembly({ assemblyId: 'asm-3' }));

    facade.toggleBoundingBox();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.toggleBoundingBox());
  });

  it('should dispatch settings actions', () => {
    facade.setColorizeEnabled(true);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setColorizeEnabled({ enabled: true }));

    facade.setTagsEnabled(true);
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setTagsEnabled({ enabled: true }));

    facade.setSelectionMode('parts');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setSelectionMode({ mode: 'parts' }));
  });

  it('should dispatch resetState', () => {
    facade.resetState();
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.resetAssemblyMutationState());
  });

  it('should emit createAssemblySuccess$ when action is dispatched', async () => {
    const assembly = createAssembly({ id: 'new-asm' });
    const resultPromise = firstValueFrom(facade.createAssemblySuccess$);
    actionsSubject.next(AssembliesActions.createAssemblySuccess({ assembly }));
    const result = await resultPromise;
    expect(result.assembly).toEqual(assembly);
  });

  it('should emit deleteAssemblySuccess$ when action is dispatched', async () => {
    const resultPromise = firstValueFrom(facade.deleteAssemblySuccess$);
    actionsSubject.next(AssembliesActions.deleteAssemblySuccess({ id: 'asm-1' }));
    const result = await resultPromise;
    expect(result.id).toBe('asm-1');
  });

  it('should dispatch setSearchTerm', () => {
    facade.setSearchTerm('pipe');
    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setSearchTerm({ searchTerm: 'pipe' }));
  });

  it('should expose selectedPartCount$ and hasSelectedParts$ derived from selectedPartIds', async () => {
    store.setState({
      [ASSEMBLIES_FEATURE_KEY]: {
        ...initialState,
        selectedPartIds: ['p1', 'p2'],
      },
    });
    await expect(firstValueFrom(facade.selectedPartCount$)).resolves.toBe(2);
    await expect(firstValueFrom(facade.hasSelectedParts$)).resolves.toBe(true);
  });

  it('should expose hasSelectedParts$ as false when no parts selected', async () => {
    store.setState({ [ASSEMBLIES_FEATURE_KEY]: { ...initialState, selectedPartIds: [] } });
    await expect(firstValueFrom(facade.hasSelectedParts$)).resolves.toBe(false);
  });

  it('should expose activeAssembly$ derived from activeAssemblyId', async () => {
    const assembly = createAssembly({ id: 'asm-1' });
    store.setState({
      [ASSEMBLIES_FEATURE_KEY]: {
        ...initialState,
        assemblies: [assembly],
        activeAssemblyId: 'asm-1',
      },
    });
    await expect(firstValueFrom(facade.activeAssembly$)).resolves.toEqual(assembly);
  });

  it('selectAssemblyById should return matching assembly', async () => {
    const result = await firstValueFrom(facade.selectAssemblyById('asm-1'));
    expect(result?.id).toBe('asm-1');
  });

  it('selectEditingAssembly should return assembly matching editingAssemblyId', async () => {
    store.setState({
      [ASSEMBLIES_FEATURE_KEY]: {
        ...initialState,
        assemblies: [createAssembly({ id: 'asm-1' })],
        editingAssemblyId: 'asm-1',
      },
    });
    const result = await firstValueFrom(facade.selectEditingAssembly());
    expect(result?.id).toBe('asm-1');
  });
});
