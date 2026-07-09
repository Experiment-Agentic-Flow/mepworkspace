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
    };

    beforeEach(() => {
      bridge = {
        setSelection: jest.fn(),
        clearSelection: jest.fn(),
        fitToSelection: jest.fn(),
        colorize: jest.fn(),
        resetColors: jest.fn(),
        setVisibility: jest.fn(),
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
