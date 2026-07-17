import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ViewerIntegrationService, ViewerElementInfo } from './viewer-integration.service';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import { DomainType } from '../../models/assembly.model';
import { provideMockStore } from '@ngrx/store/testing';

describe('ViewerIntegrationService', () => {
  let service: ViewerIntegrationService;
  let assemblyFacade: jest.Mocked<AssemblyFacade>;

  beforeEach(() => {
    const assemblyFacadeMock = {
      setSelectedElements: jest.fn(),
      unloadModelData: jest.fn(),
      clearModelData: jest.fn(),
      allAssemblies$: of([]),
    };

    TestBed.configureTestingModule({
      providers: [
        ViewerIntegrationService,
        provideMockStore({}),
        { provide: AssemblyFacade, useValue: assemblyFacadeMock },
      ],
    });

    service = TestBed.inject(ViewerIntegrationService);
    assemblyFacade = TestBed.inject(AssemblyFacade) as jest.Mocked<AssemblyFacade>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getConnectedElements', () => {
    it('should return array with just selected ID when no viewer is set', async () => {
      const result = await service.getConnectedElements('element-1');
      expect(result).toEqual(['element-1']);
    });

    it('should return array with just selected ID when element info cannot be retrieved', async () => {
      // Set up a mock viewer
      const mockViewer = {
        getModels: jest.fn().mockReturnValue([]),
        getObjectProperties: jest.fn().mockResolvedValue(null),
        getObjectBounds: jest.fn().mockResolvedValue(null),
      };
      service.setViewerInstance(mockViewer, 'test-model');

      const result = await service.getConnectedElements('element-1');
      expect(result).toContain('element-1');
    });
  });

  describe('boundingBoxesIntersect (private method tested via getConnectedElements)', () => {
    it('should detect intersecting bounding boxes', () => {
      // Access the private method through reflection for testing
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 5, y: 5, z: 5 },
        max: { x: 15, y: 15, z: 15 },
      };

      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(true);
    });

    it('should detect non-intersecting bounding boxes', () => {
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 20, y: 20, z: 20 },
        max: { x: 30, y: 30, z: 30 },
      };

      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(false);
    });

    it('should use tolerance to detect nearby bounding boxes', () => {
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 10.4, y: 0, z: 0 },
        max: { x: 20, y: 10, z: 10 },
      };

      // Should not intersect without tolerance
      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(false);
      // Should intersect with tolerance of 0.5
      expect(boundingBoxesIntersect(box1, box2, 0.5)).toBe(true);
    });
  });

  describe('extractConnectedIds (private method)', () => {
    it('should extract connected IDs from string property', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedId: 'element-2',
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
    });

    it('should extract connected IDs from comma-separated string', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedIds: 'element-2,element-3,element-4',
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
      expect(result).toContain('element-3');
      expect(result).toContain('element-4');
    });

    it('should extract connected IDs from array property', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedIds: ['element-2', 'element-3'],
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
      expect(result).toContain('element-3');
    });
  });

  describe('extractSystemName (private method)', () => {
    it('should extract system name from properties', () => {
      const extractSystemName = (service as any).extractSystemName.bind(service);

      const props = {
        systemName: 'Domestic Hot Water',
      };

      const result = extractSystemName(props);
      expect(result).toBe('Domestic Hot Water');
    });

    it('should return null when no system name found', () => {
      const extractSystemName = (service as any).extractSystemName.bind(service);

      const props = {
        otherProperty: 'value',
      };

      const result = extractSystemName(props);
      expect(result).toBeNull();
    });
  });

  describe('inferDomain', () => {
    it('should infer Pipe domain from pipe category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Pipe Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Pipe);
    });

    it('should infer Duct domain from duct category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Duct Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Duct);
    });

    it('should infer Electrical domain from conduit category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Conduit Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Electrical);
    });

    it('should return None for unknown category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Structural Framing',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.None);
    });
  });

  describe('federated bridge (module-federation viewer mode)', () => {
    // Federated composite ids carry a GUID (never numeric) after the last '-'.
    const guidIds = ['m1.trb-0aF3bZxQvHxAT4mvsq2eCd', 'm1.trb-1kP9cWyRwIyBU5nwtr3fDe'];

    let bridge: {
      setSelection: jest.Mock;
      clearSelection: jest.Mock;
      fitToSelection: jest.Mock;
      colorize: jest.Mock;
      resetColors: jest.Mock;
      setVisibility: jest.Mock;
      getEntityIds: jest.Mock;
      resolveLegacyId: jest.Mock;
    };

    beforeEach(() => {
      bridge = {
        setSelection: jest.fn(),
        clearSelection: jest.fn(),
        fitToSelection: jest.fn(),
        colorize: jest.fn(),
        resetColors: jest.fn(),
        setVisibility: jest.fn(),
        getEntityIds: jest.fn().mockResolvedValue([]),
        resolveLegacyId: jest.fn((id: string) => id),
      };
      service.setFederatedBridge(bridge);
    });

    describe('selectElementsInViewer', () => {
      it('routes composite GUID ids to the bridge and reports success', async () => {
        const ok = await service.selectElementsInViewer(guidIds);

        expect(ok).toBe(true);
        expect(bridge.setSelection).toHaveBeenCalledWith(guidIds);
      });

      it('returns false for empty input without touching the bridge', async () => {
        const ok = await service.selectElementsInViewer([]);

        expect(ok).toBe(false);
        expect(bridge.setSelection).not.toHaveBeenCalled();
      });

      it('prefers the direct viewer instance over the federated bridge', async () => {
        const selection = { change: jest.fn((cb: () => void) => cb()), clear: jest.fn(), add: jest.fn() };
        service.setViewerInstance({ selection }, 'm1');

        // Numeric-era ids (direct mode); the bridge must not be used.
        const ok = await service.selectElementsInViewer(['m1.trb-379']);

        expect(ok).toBe(true);
        expect(bridge.setSelection).not.toHaveBeenCalled();
        expect(selection.add).toHaveBeenCalledWith('m1.trb', [379]);
      });

      it('no longer routes to the bridge after it is cleared', async () => {
        service.setFederatedBridge(null);

        // GUID ids cannot be grouped numerically, so with no bridge this fails.
        const ok = await service.selectElementsInViewer(guidIds);

        expect(ok).toBe(false);
        expect(bridge.setSelection).not.toHaveBeenCalled();
      });
    });

    it('clearViewerSelection routes to the bridge', () => {
      service.clearViewerSelection();

      expect(bridge.clearSelection).toHaveBeenCalled();
    });

    it('fitToSelection routes to the bridge', () => {
      service.fitToSelection();

      expect(bridge.fitToSelection).toHaveBeenCalled();
    });

    describe('zoomToElements', () => {
      beforeEach(() => jest.useFakeTimers());
      afterEach(() => jest.useRealTimers());

      it('selects, mirrors app state, fits, and suppresses the selection echo', async () => {
        const pending = service.zoomToElements(guidIds);

        // Programmatic flag must be up while the echoed selection event can arrive.
        expect(service.isProgrammaticSelection()).toBe(true);
        expect(bridge.setSelection).toHaveBeenCalledWith(guidIds);
        expect(assemblyFacade.setSelectedElements).toHaveBeenCalledWith(guidIds);
        expect(bridge.fitToSelection).toHaveBeenCalled();

        await jest.runAllTimersAsync();
        await pending;

        expect(bridge.setVisibility).toHaveBeenCalledWith(guidIds, true);
        expect(service.isProgrammaticSelection()).toBe(false);
      });
    });

    describe('highlightAssembly', () => {
      beforeEach(() => jest.useFakeTimers());
      afterEach(() => jest.useRealTimers());

      it('selects the assembly elements and fits the camera via the bridge', async () => {
        const assembly = { id: 'a1', itemIds: guidIds } as any;

        const pending = service.highlightAssembly(assembly);
        expect(service.isProgrammaticSelection()).toBe(true);

        // The 500ms settle timer is scheduled after an internal await; the
        // async timer API flushes microtasks interleaved with timers.
        await jest.runAllTimersAsync();
        await pending;

        expect(bridge.setSelection).toHaveBeenCalledWith(guidIds);
        expect(bridge.fitToSelection).toHaveBeenCalled();
        expect(service.isProgrammaticSelection()).toBe(false);
      });

      it('does nothing for an assembly without item ids', async () => {
        await service.highlightAssembly({ id: 'a1', itemIds: [] } as any);

        expect(bridge.setSelection).not.toHaveBeenCalled();
        expect(bridge.fitToSelection).not.toHaveBeenCalled();
      });
    });

    describe('programmatic-selection guard (ref-counted, review C1)', () => {
      it('stays raised until the LAST overlapping operation settles', async () => {
        jest.useFakeTimers();
        try {
          // Two guarded ops overlap: a 500ms one and a 150ms one.
          const outer = service.runProgrammaticSelection(
            () => new Promise<void>((resolve) => setTimeout(resolve, 500))
          );
          const inner = service.runProgrammaticSelection(
            () => new Promise<void>((resolve) => setTimeout(resolve, 150))
          );
          expect(service.isProgrammaticSelection()).toBe(true);

          // Inner (150ms) settles first — the guard must remain up (a boolean
          // flag would have been cleared here, leaking the outer op's echo).
          await jest.advanceTimersByTimeAsync(150);
          await inner;
          expect(service.isProgrammaticSelection()).toBe(true);

          // Only once the outer op settles does the guard drop.
          await jest.advanceTimersByTimeAsync(350);
          await outer;
          expect(service.isProgrammaticSelection()).toBe(false);
        } finally {
          jest.useRealTimers();
        }
      });

      it('lowers the guard even when the block throws', async () => {
        await expect(
          service.runProgrammaticSelection(() => {
            throw new Error('boom');
          })
        ).rejects.toThrow('boom');
        expect(service.isProgrammaticSelection()).toBe(false);
      });
    });

    describe('selectAndZoomToElements (review C2)', () => {
      beforeEach(() => jest.useFakeTimers());
      afterEach(() => jest.useRealTimers());

      it('sends the selection exactly once (no unguarded pre-select)', async () => {
        const pending = service.selectAndZoomToElements(guidIds);
        await jest.runAllTimersAsync();
        await pending;

        // zoomToElements is the single send; a separate pre-select would have
        // made this 2 and leaked an echo outside the guard.
        expect(bridge.setSelection).toHaveBeenCalledTimes(1);
        expect(bridge.setSelection).toHaveBeenCalledWith(guidIds);
        expect(service.isProgrammaticSelection()).toBe(false);
      });
    });

    describe('colorization', () => {
      it('colorizeElements routes composite ids and the material to the bridge', async () => {
        await service.colorizeElements(guidIds, '#ff0000');

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#ff0000' });
      });

      it('colorizeElements includes opacity only when provided', async () => {
        await service.colorizeElements(guidIds, '#ff0000', 0.5);

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#ff0000', opacity: 0.5 });
      });

      it('colorizeAssemblyElements applies the assembly color via the bridge', async () => {
        await service.colorizeAssemblyElements({ id: 'a1', itemIds: guidIds, assemblyColor: '#00ff00' } as any);

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#00ff00' });
      });

      it('clearElementColors routes to resetColors', async () => {
        await service.clearElementColors(guidIds);

        expect(bridge.resetColors).toHaveBeenCalledWith(guidIds);
      });

      it('clearAllColors resets exactly the previously colorized ids', async () => {
        await service.colorizeElements(guidIds, '#ff0000');

        await service.clearAllColors();

        expect(bridge.resetColors).toHaveBeenCalledWith(guidIds);
      });

      it('setElementsGhosted applies grey + semi-transparent via the bridge', async () => {
        await service.setElementsGhosted(guidIds);

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#9E9E9E', opacity: 0.25 });
      });

      describe('unassigned ghosting toggle', () => {
        const GHOST = { color: '#9E9E9E', opacity: 0.25 };
        const assembly = { id: 'a1', itemIds: [guidIds[0]], assemblyColor: '#00ff00' } as any;

        it('colorizeByAssemblies ghosts the unassigned remainder by default', async () => {
          await service.colorizeByAssemblies([assembly], guidIds);

          expect(bridge.colorize).toHaveBeenCalledWith([guidIds[0]], { color: '#00ff00' });
          expect(bridge.colorize).toHaveBeenCalledWith([guidIds[1]], GHOST);
        });

        it('colorizeByAssemblies leaves the unassigned remainder opaque when ghostUnassigned=false', async () => {
          await service.colorizeByAssemblies([assembly], guidIds, undefined, false);

          expect(bridge.colorize).toHaveBeenCalledWith([guidIds[0]], { color: '#00ff00' });
          // The unassigned id is never ghosted.
          expect(bridge.colorize).not.toHaveBeenCalledWith([guidIds[1]], GHOST);
        });

        it('colorizeByWorkPackages leaves the unassigned remainder opaque when ghostUnassigned=false', async () => {
          const wp = { id: 'wp1', workPackageColor: '#0000ff', children: [] } as any;
          const wpAssembly = { id: 'a1', workPackageId: 'wp1', itemIds: [guidIds[0]] } as any;

          await service.colorizeByWorkPackages([wp], [wpAssembly], guidIds, false);

          expect(bridge.colorize).toHaveBeenCalledWith([guidIds[0]], { color: '#0000ff' });
          expect(bridge.colorize).not.toHaveBeenCalledWith([guidIds[1]], GHOST);
        });
      });
    });

    describe('current model id (federated flow, review A7)', () => {
      it('keeps an explicitly set current model while it stays loaded', () => {
        service.setLoadedFederatedModels(['m1', 'm2']);
        service.updateCurrentModelId('m2');

        service.setLoadedFederatedModels(['m1', 'm2']);

        expect(service.getCurrentModelId()).toBe('m2');
      });

      it('falls back to a remaining model when the current one unloads', () => {
        service.setLoadedFederatedModels(['m1', 'm2']);
        service.updateCurrentModelId('m2');

        service.setLoadedFederatedModels(['m1']);

        expect(service.getCurrentModelId()).toBe('m1');
      });

      it('clears the current model when the last model unloads', () => {
        service.setLoadedFederatedModels(['m1']);
        service.updateCurrentModelId('m1');

        service.setLoadedFederatedModels([]);

        expect(service.getCurrentModelId()).toBe('');
      });
    });

    describe('assembly data cleanup on unload (stale project-switch data)', () => {
      it('unloads assembly data for a model that drops out of the loaded set', () => {
        service.setLoadedFederatedModels(['m1', 'm2']);

        service.setLoadedFederatedModels(['m1']);

        expect(assemblyFacade.unloadModelData).toHaveBeenCalledWith('m2');
        expect(assemblyFacade.clearModelData).not.toHaveBeenCalled();
      });

      it('unloads the previous model when the loaded model is replaced (project switch)', () => {
        service.setLoadedFederatedModels(['tqMrP5EYq4w']);

        service.setLoadedFederatedModels(['rsMneTzaHKY']);

        expect(assemblyFacade.unloadModelData).toHaveBeenCalledWith('tqMrP5EYq4w');
        expect(assemblyFacade.unloadModelData).not.toHaveBeenCalledWith('rsMneTzaHKY');
      });

      it('clears all model data when the last model unloads', () => {
        service.setLoadedFederatedModels(['m1']);

        service.setLoadedFederatedModels([]);

        expect(assemblyFacade.clearModelData).toHaveBeenCalled();
        expect(assemblyFacade.unloadModelData).not.toHaveBeenCalled();
      });

      it('does not touch assembly data when nothing was removed', () => {
        service.setLoadedFederatedModels(['m1']);
        service.setLoadedFederatedModels(['m1', 'm2']);

        expect(assemblyFacade.unloadModelData).not.toHaveBeenCalled();
        expect(assemblyFacade.clearModelData).not.toHaveBeenCalled();
      });
    });

    describe('highlight / isolate (federated branches, review A4)', () => {
      it('highlightElements colorizes via the bridge with the default selection color', async () => {
        await service.highlightElements(guidIds);

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#4da6ff' });
      });

      it('highlightElements honors an explicit color', async () => {
        await service.highlightElements(guidIds, '#ff0000');

        expect(bridge.colorize).toHaveBeenCalledWith(guidIds, { color: '#ff0000' });
      });

      it('clearHighlights resets only highlighted elements', async () => {
        await service.highlightElements(guidIds);
        await service.clearHighlights();

        expect(bridge.resetColors).toHaveBeenCalledWith(guidIds);
        // Nothing further once the highlight set is drained.
        bridge.resetColors.mockClear();
        await service.clearHighlights();
        expect(bridge.resetColors).not.toHaveBeenCalled();
      });

      it('clearHighlights re-applies the color-by color a highlight overrode', async () => {
        await service.colorizeElements([guidIds[0]], '#00ff00');
        await service.highlightElements(guidIds);
        bridge.colorize.mockClear();

        await service.clearHighlights();

        expect(bridge.resetColors).toHaveBeenCalledWith(guidIds);
        expect(bridge.colorize).toHaveBeenCalledWith([guidIds[0]], { color: '#00ff00' });
      });

      it('isolateElements hides the complement of the isolated set', async () => {
        const others = ['m1.trb-2kP9cWyRwIyBU5nwtr3fDe', 'm1.trb-3lQ0dXzSxJzCV6oxus4gEf'];
        service.setLoadedFederatedModels(['m1']);
        bridge.getEntityIds.mockResolvedValue([...guidIds, ...others]);

        await service.isolateElements([guidIds[0], guidIds[1]]);

        // Only the complement is hidden (focused elements stay visible from model load)
        expect(bridge.setVisibility).toHaveBeenCalledWith(others, false);

        // showAllElements restores exactly what the isolate hid.
        await service.showAllElements();
        expect(bridge.setVisibility).toHaveBeenCalledWith(others, true);
      });

      it('isolateElements resolves Revit UniqueIds before isolating', async () => {
        const REVIT_ID = 'be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361';
        service.setLoadedFederatedModels(['m1']);
        // The model contains the element the Revit id derives to, plus others.
        const resolved = service.resolveToViewerIds([REVIT_ID]);
        bridge.getEntityIds.mockResolvedValue([...resolved, ...guidIds]);

        await service.isolateElements([REVIT_ID]);

        // Only the OTHER elements hide - the derived composite stays visible.
        expect(bridge.setVisibility).toHaveBeenCalledWith(guidIds, false);
      });
    });

    describe('getAvailableElementIds (federated element enumeration, review A3)', () => {
      it('aggregates entity ids across every loaded federated model', async () => {
        service.setLoadedFederatedModels(['m1', 'm2']);
        bridge.getEntityIds.mockImplementation((modelId: string) =>
          Promise.resolve([`${modelId}.trb-0aF3bZxQvHxAT4mvsq2eCd`])
        );

        const ids = await service.getAvailableElementIds();

        expect(bridge.getEntityIds).toHaveBeenCalledWith('m1');
        expect(bridge.getEntityIds).toHaveBeenCalledWith('m2');
        expect(ids).toEqual(['m1.trb-0aF3bZxQvHxAT4mvsq2eCd', 'm2.trb-0aF3bZxQvHxAT4mvsq2eCd']);
      });

      it('returns [] when no federated model is loaded', async () => {
        service.setLoadedFederatedModels([]);

        expect(await service.getAvailableElementIds()).toEqual([]);
        expect(bridge.getEntityIds).not.toHaveBeenCalled();
      });

      it('keeps other models best-effort when one model fails to enumerate', async () => {
        service.setLoadedFederatedModels(['bad', 'good']);
        bridge.getEntityIds.mockImplementation((modelId: string) =>
          modelId === 'bad'
            ? Promise.reject(new Error('not indexed'))
            : Promise.resolve(['good.trb-0aF3bZxQvHxAT4mvsq2eCd'])
        );

        expect(await service.getAvailableElementIds()).toEqual(['good.trb-0aF3bZxQvHxAT4mvsq2eCd']);
      });
    });

    describe('resolveToViewerIds (BOM Revit ids -> GUID composites)', () => {
      const REVIT_ID = 'be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361';

      it('mints derived-GUID composites against every loaded federated model', () => {
        service.setLoadedFederatedModels(['m1', 'm2']);

        const resolved = service.resolveToViewerIds([REVIT_ID]);

        expect(resolved).toHaveLength(2);
        expect(resolved[0]).toMatch(/^m1\.trb-[0-9A-Za-z_$]{22}$/);
        expect(resolved[1]).toMatch(/^m2\.trb-[0-9A-Za-z_$]{22}$/);
        // Same derivation both times - only the model scope differs.
        expect(resolved[0].split('.trb-')[1]).toBe(resolved[1].split('.trb-')[1]);
      });

      it('passes composite ids through untouched (idempotent)', () => {
        service.setLoadedFederatedModels(['m1']);

        const ids = ['m1.trb-379', 'm1.trb-2O2Fr$t4X7Zf8NOew3FLKI'];

        expect(service.resolveToViewerIds(ids)).toEqual(ids);
      });

      it('normalizes legacy numeric composites to GUID composites when alias exists', () => {
        service.setLoadedFederatedModels(['m1']);
        bridge.resolveLegacyId.mockImplementation((id: string) =>
          id === 'm1.trb-379' ? 'm1.trb-2WtyWiXibBUhNqJaGfbFsM' : id,
        );

        expect(service.resolveToViewerIds(['m1.trb-379'])).toEqual(['m1.trb-2WtyWiXibBUhNqJaGfbFsM']);
      });

      it('normalizes bare legacy numeric ids through model-scoped aliases when available', () => {
        service.setLoadedFederatedModels(['m1']);
        bridge.resolveLegacyId.mockImplementation((id: string) =>
          id === 'm1.trb-379' ? 'm1.trb-2WtyWiXibBUhNqJaGfbFsM' : id,
        );

        expect(service.resolveToViewerIds(['379'])).toEqual(['m1.trb-2WtyWiXibBUhNqJaGfbFsM']);
      });

      it('keeps raw Revit ids when no model is loaded (best-effort)', () => {
        service.setLoadedFederatedModels([]);

        expect(service.resolveToViewerIds([REVIT_ID])).toEqual([REVIT_ID]);
      });

      it('dedupes repeated inputs', () => {
        service.setLoadedFederatedModels(['m1']);

        expect(service.resolveToViewerIds([REVIT_ID, REVIT_ID])).toHaveLength(1);
      });

      it('selectElementsInViewer resolves Revit ids before hitting the bridge', async () => {
        service.setLoadedFederatedModels(['m1']);

        await service.selectElementsInViewer([REVIT_ID]);

        const sent = bridge.setSelection.mock.calls[0][0] as string[];
        expect(sent).toHaveLength(1);
        expect(sent[0]).toMatch(/^m1\.trb-[0-9A-Za-z_$]{22}$/);
      });

      it('zoomToElements resolves Revit ids and mirrors the RESOLVED ids to app state', async () => {
        service.setLoadedFederatedModels(['m1']);
        jest.useFakeTimers();
        try {
          const pending = service.zoomToElements([REVIT_ID]);
          const sent = bridge.setSelection.mock.calls[0][0] as string[];
          expect(sent[0]).toMatch(/^m1\.trb-[0-9A-Za-z_$]{22}$/);
          expect(assemblyFacade.setSelectedElements).toHaveBeenCalledWith(sent);
          await jest.runAllTimersAsync();
          await pending;
        } finally {
          jest.useRealTimers();
        }
      });
    });

    describe('visibility', () => {
      it('hideElements uses the true visibility toggle', async () => {
        await service.hideElements(guidIds);

        expect(bridge.setVisibility).toHaveBeenCalledWith(guidIds, false);
      });

      it('unhideElements restores visibility', async () => {
        await service.unhideElements(guidIds);

        expect(bridge.setVisibility).toHaveBeenCalledWith(guidIds, true);
      });
    });
  });
});
