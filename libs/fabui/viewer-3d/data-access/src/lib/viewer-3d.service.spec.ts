import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Viewer3DActions } from './+state/viewer-3d.actions';
import {
  CONTRACT_VERSION,
  FAB3D_EVENTS,
  Fab3DEntityRef,
  Fab3DSelectionRef,
  Fab3DViewerController,
  Fab3DViewerElement,
} from './fab-3d-viewer-contract';
import { Viewer3DService } from './viewer-3d.service';

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

function createMockController(apiVersion = CONTRACT_VERSION): jest.Mocked<Fab3DViewerController> {
  return {
    apiVersion,
    isReady: true,
    initialize: jest.fn(),
    setDisplayOptions: jest.fn(),
    setSelection: jest.fn(),
    addToSelection: jest.fn(),
    clearSelection: jest.fn(),
    getSelection: jest.fn().mockReturnValue([]),
    loadModel: jest.fn().mockResolvedValue(undefined),
    unloadModel: jest.fn().mockResolvedValue(undefined),
    getLoadedModelIds: jest.fn().mockReturnValue([]),
    isModelVisible: jest.fn().mockReturnValue(false),
    colorize: jest.fn().mockResolvedValue(undefined),
    resetColors: jest.fn().mockResolvedValue(undefined),
    resetAllColors: jest.fn().mockResolvedValue(undefined),
    setModelOpacity: jest.fn().mockResolvedValue(undefined),
    setModelConfig: jest.fn().mockResolvedValue(undefined),
    setVisibility: jest.fn().mockResolvedValue(undefined),
    fitToView: jest.fn().mockResolvedValue(undefined),
    fitToSelection: jest.fn().mockResolvedValue(undefined),
    getProperties: jest.fn().mockResolvedValue(undefined),
    getEntities: jest.fn().mockResolvedValue([]),
    dispose: jest.fn(),
  } as jest.Mocked<Fab3DViewerController>;
}

/**
 * Creates a minimal Fab3DViewerElement mock that captures registered listeners
 * so tests can fire events manually via `fireEvent`.
 */
function createMockElement(controller?: Fab3DViewerController): {
  element: Fab3DViewerElement;
  fireEvent: (type: string, detail: unknown) => void;
} {
  const captured = new Map<string, EventListener[]>();

  const element = {
    fab3dApi: controller,
    addEventListener: jest.fn((type: string, listener: EventListener) => {
      const arr = captured.get(type) ?? [];
      arr.push(listener);
      captured.set(type, arr);
    }),
    removeEventListener: jest.fn(),
  } as unknown as Fab3DViewerElement;

  const fireEvent = (type: string, detail: unknown): void => {
    const event = new CustomEvent(type, { detail });
    for (const l of captured.get(type) ?? []) {
      l(event as unknown as Event);
    }
  };

  return { element, fireEvent };
}

// ---------------------------------------------------------------------------
// Spec
// ---------------------------------------------------------------------------

describe('Viewer3DService', () => {
  let service: Viewer3DService;
  let store: MockStore;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [Viewer3DService, provideMockStore()],
    });

    service = TestBed.inject(Viewer3DService);
    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // -------------------------------------------------------------------------
  // attach() — controller already present on the element
  // -------------------------------------------------------------------------

  describe('attach() — controller already present', () => {
    it('should dispatch viewerReady immediately', () => {
      // Arrange
      const controller = createMockController();
      const { element } = createMockElement(controller);

      // Act
      service.attach(element);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerReady({ apiVersion: CONTRACT_VERSION }));
    });

    it('should register listeners for selectionChanged, modelLoaded, and modelError events', () => {
      // Arrange
      const { element } = createMockElement(createMockController());

      // Act
      service.attach(element);

      // Assert
      const registeredTypes = (element.addEventListener as jest.Mock).mock.calls.map(([type]: [string]) => type);
      expect(registeredTypes).toContain(FAB3D_EVENTS.selectionChanged);
      expect(registeredTypes).toContain(FAB3D_EVENTS.modelLoaded);
      expect(registeredTypes).toContain(FAB3D_EVENTS.modelError);
    });

    it('should refuse to bind and dispatch viewerIncompatible on a version mismatch (strict handshake)', () => {
      // Arrange
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const controller = createMockController('0.0.0');
      const { element } = createMockElement(controller);

      // Act
      service.attach(element);
      service.clearSelection();

      // Assert — not bound: no viewerReady, no command pass-through, mismatch surfaced
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.viewerIncompatible({ hostVersion: CONTRACT_VERSION, remoteVersion: '0.0.0' })
      );
      expect(store.dispatch).not.toHaveBeenCalledWith(Viewer3DActions.viewerReady({ apiVersion: '0.0.0' }));
      expect(controller.clearSelection).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('contract version mismatch'));
    });

    it('should NOT log an error when the remote apiVersion matches CONTRACT_VERSION', () => {
      // Arrange
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const { element } = createMockElement(createMockController(CONTRACT_VERSION));

      // Act
      service.attach(element);

      // Assert
      expect(errorSpy).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // attach() — awaiting fab3d:ready
  // -------------------------------------------------------------------------

  describe('attach() — controller not yet present (awaiting fab3d:ready)', () => {
    it('should NOT dispatch before the ready event fires', () => {
      // Arrange
      const { element } = createMockElement(/* no controller */);

      // Act
      service.attach(element);

      // Assert
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should register a fab3d:ready listener', () => {
      // Arrange
      const { element } = createMockElement();

      // Act
      service.attach(element);

      // Assert
      const registeredTypes = (element.addEventListener as jest.Mock).mock.calls.map(([type]: [string]) => type);
      expect(registeredTypes).toContain(FAB3D_EVENTS.ready);
    });

    it('should dispatch viewerReady when the fab3d:ready event fires', () => {
      // Arrange
      const controller = createMockController();
      const { element, fireEvent } = createMockElement();

      service.attach(element);

      // Simulate the remote attaching the controller and firing the event
      (element as unknown as { fab3dApi: Fab3DViewerController }).fab3dApi = controller;
      fireEvent(FAB3D_EVENTS.ready, {});

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerReady({ apiVersion: CONTRACT_VERSION }));
    });
  });

  // -------------------------------------------------------------------------
  // attach() — controller replacement on the same element
  // -------------------------------------------------------------------------

  describe('attach() — controller replacement on the same element', () => {
    it('should register a fab3d:ready listener even when the controller is already present', () => {
      // Arrange
      const { element } = createMockElement(createMockController());

      // Act
      service.attach(element);

      // Assert
      const registeredTypes = (element.addEventListener as jest.Mock).mock.calls.map(([type]: [string]) => type);
      expect(registeredTypes).toContain(FAB3D_EVENTS.ready);
    });

    it('should re-dispatch viewerReady when the remote replaces the controller and re-fires ready', () => {
      // Arrange — first mount binds directly (controller already present)
      const { element, fireEvent } = createMockElement(createMockController());
      service.attach(element);
      (store.dispatch as jest.Mock).mockClear();

      // Act — remote re-initializes: new controller on the SAME element + new ready event
      const replacement = createMockController();
      (element as unknown as { fab3dApi: Fab3DViewerController }).fab3dApi = replacement;
      fireEvent(FAB3D_EVENTS.ready, {});

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerReady({ apiVersion: CONTRACT_VERSION }));
    });

    it('should route commands and whenReady() to the replacement controller', async () => {
      // Arrange
      const original = createMockController();
      const { element, fireEvent } = createMockElement(original);
      service.attach(element);

      // Act — controller replaced on the same element
      const replacement = createMockController();
      (element as unknown as { fab3dApi: Fab3DViewerController }).fab3dApi = replacement;
      fireEvent(FAB3D_EVENTS.ready, {});
      service.clearSelection();

      // Assert — commands go to the new controller, not the disposed one
      expect(replacement.clearSelection).toHaveBeenCalled();
      expect(original.clearSelection).not.toHaveBeenCalled();
      await expect(service.whenReady()).resolves.toBe(replacement);
    });
  });

  // -------------------------------------------------------------------------
  // attach() — idempotency
  // -------------------------------------------------------------------------

  describe('attach() — idempotency', () => {
    it('should be a no-op when the same element is attached a second time', () => {
      // Arrange
      const { element } = createMockElement(createMockController());
      service.attach(element);
      const dispatchCallCount = (store.dispatch as jest.Mock).mock.calls.length;
      const addListenerCallCount = (element.addEventListener as jest.Mock).mock.calls.length;

      // Act
      service.attach(element);

      // Assert — no extra dispatches or listener registrations
      expect((store.dispatch as jest.Mock).mock.calls.length).toBe(dispatchCallCount);
      expect((element.addEventListener as jest.Mock).mock.calls.length).toBe(addListenerCallCount);
    });

    it('should detach from the old element when a new element is provided', () => {
      // Arrange
      const { element: first } = createMockElement(createMockController());
      const { element: second } = createMockElement(createMockController());

      // Act
      service.attach(first);
      service.attach(second);

      // Assert — first element's listeners were removed
      expect(first.removeEventListener).toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // Element events → store dispatch
  // -------------------------------------------------------------------------

  describe('element events → store dispatch', () => {
    let fireEvent: (type: string, detail: unknown) => void;

    beforeEach(() => {
      const { element, fireEvent: fire } = createMockElement(createMockController());
      fireEvent = fire;
      service.attach(element);
      // Clear the viewerReady dispatch that happened during attach
      (store.dispatch as jest.Mock).mockClear();
    });

    it('fab3d:selection-changed should dispatch viewerSelectionChanged', () => {
      // Arrange — the v2 payload pairs both identities per entity.
      const refs: Fab3DSelectionRef[] = [
        {
          modelId: 'm1',
          entities: [
            { entityId: 1, guid: 'g1' },
            { entityId: 2, guid: 'g2' },
          ],
        },
      ];

      // Act
      fireEvent(FAB3D_EVENTS.selectionChanged, { selection: refs });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerSelectionChanged({ refs }));
    });

    it('fab3d:model-loaded should dispatch modelLoaded', () => {
      // Act
      fireEvent(FAB3D_EVENTS.modelLoaded, { modelId: 'm1' });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.modelLoaded({ modelId: 'm1' }));
    });

    it('fab3d:model-error should dispatch modelError', () => {
      // Act
      fireEvent(FAB3D_EVENTS.modelError, { modelId: 'm1', error: 'network timeout' });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.modelError({ modelId: 'm1', error: 'network timeout' })
      );
    });

    it('fab3d:model-unloaded should dispatch modelUnloaded', () => {
      // Act
      fireEvent(FAB3D_EVENTS.modelUnloaded, { modelId: 'm1' });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.modelUnloaded({ modelId: 'm1' }));
    });
  });

  // -------------------------------------------------------------------------
  // fab3d:disposed
  // -------------------------------------------------------------------------

  describe('fab3d:disposed', () => {
    it('should dispatch viewerDisposed and drop the controller', () => {
      // Arrange
      const controller = createMockController();
      const { element, fireEvent } = createMockElement(controller);
      service.attach(element);
      (store.dispatch as jest.Mock).mockClear();

      // Act
      fireEvent(FAB3D_EVENTS.disposed, undefined);
      service.clearSelection();

      // Assert — action dispatched, commands no longer reach the dead controller
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerDisposed());
      expect(controller.clearSelection).not.toHaveBeenCalled();
    });

    it('should leave whenReady() pending until the next fab3d:ready', async () => {
      // Arrange
      const { element, fireEvent } = createMockElement(createMockController());
      service.attach(element);

      // Act — dispose, then a fresh controller becomes ready on the same element
      fireEvent(FAB3D_EVENTS.disposed, undefined);
      const pending = service.whenReady();
      const fresh = createMockController();
      (element as unknown as { fab3dApi: Fab3DViewerController }).fab3dApi = fresh;
      fireEvent(FAB3D_EVENTS.ready, {});

      // Assert
      await expect(pending).resolves.toBe(fresh);
    });
  });

  // -------------------------------------------------------------------------
  // detach()
  // -------------------------------------------------------------------------

  describe('detach()', () => {
    it('should remove all registered event listeners from the element', () => {
      // Arrange
      const { element } = createMockElement(createMockController());
      service.attach(element);
      const listenersAdded = (element.addEventListener as jest.Mock).mock.calls.length;

      // Act
      service.detach();

      // Assert
      expect(element.removeEventListener).toHaveBeenCalledTimes(listenersAdded);
    });

    it('should be safe to call before any attach', () => {
      expect(() => service.detach()).not.toThrow();
    });

    it('should be safe to call twice', () => {
      // Arrange
      const { element } = createMockElement(createMockController());
      service.attach(element);

      // Act / Assert — second detach should not throw
      service.detach();
      expect(() => service.detach()).not.toThrow();
    });

    it('should dispatch viewerDetached when detaching from an attached element', () => {
      // Arrange
      const { element } = createMockElement(createMockController());
      service.attach(element);
      (store.dispatch as jest.Mock).mockClear();

      // Act
      service.detach();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.viewerDetached());
    });

    it('should NOT dispatch viewerDetached when nothing was attached', () => {
      // Act
      service.detach();

      // Assert
      expect(store.dispatch).not.toHaveBeenCalledWith(Viewer3DActions.viewerDetached());
    });
  });

  // -------------------------------------------------------------------------
  // whenReady()
  // -------------------------------------------------------------------------

  describe('whenReady()', () => {
    it('should resolve with the controller when the element already has fab3dApi', async () => {
      // Arrange
      const controller = createMockController();
      const { element } = createMockElement(controller);

      // Act
      service.attach(element);
      const result = await service.whenReady();

      // Assert
      expect(result).toBe(controller);
    });

    it('should resolve with the controller after fab3d:ready fires', async () => {
      // Arrange
      const controller = createMockController();
      const { element, fireEvent } = createMockElement(/* no controller */);

      service.attach(element);

      // Simulate the remote firing the ready event
      (element as unknown as { fab3dApi: Fab3DViewerController }).fab3dApi = controller;
      fireEvent(FAB3D_EVENTS.ready, {});

      // Act
      const result = await service.whenReady();

      // Assert
      expect(result).toBe(controller);
    });

    it('should not replay a controller from a previous attach after detach()', async () => {
      // Arrange — first mount attaches and is then torn down
      const staleController = createMockController();
      const { element: first } = createMockElement(staleController);
      service.attach(first);
      service.detach();

      // Act — a second mount awaits readiness before its remote is ready
      const pending = service.whenReady();
      const freshController = createMockController();
      const { element: second } = createMockElement(freshController);
      service.attach(second);

      // Assert — resolves with the new controller, not the disposed one
      await expect(pending).resolves.toBe(freshController);
    });

    it('should remain pending after detach() when no controller attaches again', async () => {
      // Arrange — attach and tear down; the service has no controller now
      const { element } = createMockElement(createMockController());
      service.attach(element);
      service.detach();

      // Act — request readiness with no subsequent attach
      let settled = false;
      void service.whenReady().then(() => {
        settled = true;
      });
      await Promise.resolve();
      await Promise.resolve();

      // Assert — the promise waits for a future controller rather than
      // resolving with the stale/cleared value (callers guard their own
      // lifetime, e.g. the component's destroyed flag)
      expect(settled).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // Command pass-throughs — controller present
  // -------------------------------------------------------------------------

  describe('command pass-throughs — with controller', () => {
    let controller: jest.Mocked<Fab3DViewerController>;

    beforeEach(() => {
      controller = createMockController();
      const { element } = createMockElement(controller);
      service.attach(element);
    });

    it('initialize() should call controller.initialize with params', () => {
      const params = { projectId: 'p1', accountId: 'a1', region: 'us' };
      service.initialize(params);
      expect(controller.initialize).toHaveBeenCalledWith(params);
    });

    it('setSelection() should call controller.setSelection with refs', () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      service.setSelection(refs);
      expect(controller.setSelection).toHaveBeenCalledWith(refs);
    });

    it('addToSelection() should call controller.addToSelection with refs', () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      service.addToSelection(refs);
      expect(controller.addToSelection).toHaveBeenCalledWith(refs);
    });

    it('clearSelection() should call controller.clearSelection', () => {
      service.clearSelection();
      expect(controller.clearSelection).toHaveBeenCalled();
    });

    it('colorize() should call controller.colorize with refs and material', () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      const material = { color: '#FF0000', opacity: 0.8 };
      service.colorize(refs, material);
      expect(controller.colorize).toHaveBeenCalledWith(refs, material);
    });

    it('resetColors() should call controller.resetColors with refs', () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      service.resetColors(refs);
      expect(controller.resetColors).toHaveBeenCalledWith(refs);
    });

    it('resetAllColors() should call controller.resetAllColors', () => {
      service.resetAllColors();
      expect(controller.resetAllColors).toHaveBeenCalled();
    });

    it('setVisibility() should call controller.setVisibility with refs and visible flag', () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      service.setVisibility(refs, false);
      expect(controller.setVisibility).toHaveBeenCalledWith(refs, false);
    });

    it('setVisibility() should serialize visibility commands', async () => {
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      let resolveFirst!: () => void;
      const firstVisibility = new Promise<void>((resolve) => {
        resolveFirst = resolve;
      });

      controller.setVisibility
        .mockImplementationOnce(() => firstVisibility)
        .mockResolvedValueOnce(undefined);

      service.setVisibility(refs, false);
      service.setVisibility(refs, true);

      expect(controller.setVisibility).toHaveBeenCalledTimes(1);
      expect(controller.setVisibility).toHaveBeenNthCalledWith(1, refs, false);

      resolveFirst();
      await Promise.resolve();
      await Promise.resolve();

      expect(controller.setVisibility).toHaveBeenCalledTimes(2);
      expect(controller.setVisibility).toHaveBeenNthCalledWith(2, refs, true);
    });

    it('setModelOpacity() should call controller.setModelOpacity with modelId and opacity', () => {
      service.setModelOpacity('m1', 0.5);
      expect(controller.setModelOpacity).toHaveBeenCalledWith('m1', 0.5);
    });

    it('setModelConfig() should call controller.setModelConfig with modelId and config', () => {
      service.setModelConfig('m1', { opacity: 0.4, selectable: false });
      expect(controller.setModelConfig).toHaveBeenCalledWith('m1', { opacity: 0.4, selectable: false });
    });

    it('setDisplayOptions() should call controller.setDisplayOptions with the options', () => {
      service.setDisplayOptions({ theme: 'dark', backgroundColor: '#111' });
      expect(controller.setDisplayOptions).toHaveBeenCalledWith({ theme: 'dark', backgroundColor: '#111' });
    });

    it('loadModel() should call controller.loadModel with modelId', () => {
      service.loadModel('m1');
      expect(controller.loadModel).toHaveBeenCalledWith('m1', undefined);
    });

    it('loadModel() should forward fitToView opts to the controller', () => {
      service.loadModel('m1', { fitToView: true });
      expect(controller.loadModel).toHaveBeenCalledWith('m1', { fitToView: true });
    });

    it('unloadModel() should call controller.unloadModel with modelId', () => {
      service.unloadModel('m1');
      expect(controller.unloadModel).toHaveBeenCalledWith('m1');
    });

    it('fitToView() with a modelId should call controller.fitToView with that modelId', () => {
      service.fitToView('m1');
      expect(controller.fitToView).toHaveBeenCalledWith('m1', undefined);
    });

    it('fitToView() should forward tightness opts to the controller', () => {
      service.fitToView('m1', { tightness: 2 });
      expect(controller.fitToView).toHaveBeenCalledWith('m1', { tightness: 2 });
    });

    it('fitToView() with no argument should call controller.fitToView with undefined', () => {
      service.fitToView();
      expect(controller.fitToView).toHaveBeenCalledWith(undefined, undefined);
    });

    it('fitToSelection() should call controller.fitToSelection', () => {
      service.fitToSelection();
      expect(controller.fitToSelection).toHaveBeenCalled();
    });

    it('getEntities() should call controller.getEntities and return its promise', async () => {
      // Arrange
      controller.getEntities.mockResolvedValue([{ guid: 'g1' }]);

      // Act
      const result = await service.getEntities('m1', { includeProperties: true });

      // Assert
      expect(controller.getEntities).toHaveBeenCalledWith('m1', { includeProperties: true });
      expect(result).toEqual([{ guid: 'g1' }]);
    });

    it('getProperties() should call controller.getProperties and return its promise', () => {
      // Arrange
      const expected = Promise.resolve({ name: 'Wall' });
      controller.getProperties.mockReturnValue(expected);

      // Act
      const result = service.getProperties('m1', 'guid-abc');

      // Assert
      expect(controller.getProperties).toHaveBeenCalledWith('m1', 'guid-abc');
      expect(result).toBe(expected);
    });
  });

  // -------------------------------------------------------------------------
  // Command pass-throughs — no controller (no-ops)
  // -------------------------------------------------------------------------

  describe('command pass-throughs — without controller', () => {
    it('should not throw when setSelection is called', () => {
      expect(() => service.setSelection([])).not.toThrow();
    });

    it('should not throw when loadModel is called', () => {
      expect(() => service.loadModel('m1')).not.toThrow();
    });

    it('should not throw when clearSelection is called', () => {
      expect(() => service.clearSelection()).not.toThrow();
    });

    it('getProperties() should return undefined when there is no controller', () => {
      expect(service.getProperties('m1', 'guid-abc')).toBeUndefined();
    });

    it('getEntities() should resolve [] when there is no controller', async () => {
      await expect(service.getEntities('m1')).resolves.toEqual([]);
    });
  });

  // -------------------------------------------------------------------------
  // Command failure handling
  // -------------------------------------------------------------------------

  describe('command failure handling', () => {
    let controller: jest.Mocked<Fab3DViewerController>;
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      controller = createMockController();
      const { element } = createMockElement(controller);
      service.attach(element);
    });

    it('should log (not throw) when an async command rejects', async () => {
      // Arrange
      controller.colorize.mockRejectedValue(new Error('engine exploded'));

      // Act
      service.colorize([{ modelId: 'm1', guids: ['g1'] }], { color: '#FF0000' });
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Assert — rejection swallowed and surfaced as a warning
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('colorize failed'), expect.any(Error));
    });

    it('should log (not throw) when a command throws synchronously', () => {
      // Arrange
      controller.clearSelection.mockImplementation(() => {
        throw new Error('sync boom');
      });

      // Act / Assert
      expect(() => service.clearSelection()).not.toThrow();
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('clearSelection failed'), expect.any(Error));
    });
  });
});
