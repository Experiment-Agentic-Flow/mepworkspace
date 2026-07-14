import { TestBed } from '@angular/core/testing';
import { Fab3DSelectionRef, Viewer3DFacade, Viewer3DService } from '@hcworkspace/fabui/viewer3D/data-access';
import { BehaviorSubject } from 'rxjs';
import { FederatedViewerPortService } from './federated-viewer-port.service';

describe('FederatedViewerPortService', () => {
  let port: FederatedViewerPortService;
  let facade: {
    ready$: BehaviorSubject<boolean>;
    selection$: BehaviorSubject<Fab3DSelectionRef[]>;
    loadedModelIds$: BehaviorSubject<string[]>;
    lastError$: BehaviorSubject<{ modelId: string; error: string } | null>;
    incompatible$: BehaviorSubject<{ hostVersion: string; remoteVersion: string } | null>;
    setSelection: jest.Mock;
    addToSelection: jest.Mock;
    clearSelection: jest.Mock;
    colorize: jest.Mock;
    resetColors: jest.Mock;
    resetAllColors: jest.Mock;
    setVisibility: jest.Mock;
    setModelOpacity: jest.Mock;
    setModelConfig: jest.Mock;
    setDisplayOptions: jest.Mock;
    loadModel: jest.Mock;
    unloadModel: jest.Mock;
    fitToView: jest.Mock;
    fitToSelection: jest.Mock;
  };
  let viewerService: { getEntities: jest.Mock; getProperties: jest.Mock; initialize: jest.Mock };

  beforeEach(() => {
    facade = {
      ready$: new BehaviorSubject<boolean>(false),
      selection$: new BehaviorSubject<Fab3DSelectionRef[]>([]),
      loadedModelIds$: new BehaviorSubject<string[]>([]),
      lastError$: new BehaviorSubject<{ modelId: string; error: string } | null>(null),
      incompatible$: new BehaviorSubject<{ hostVersion: string; remoteVersion: string } | null>(null),
      setSelection: jest.fn(),
      addToSelection: jest.fn(),
      clearSelection: jest.fn(),
      colorize: jest.fn(),
      resetColors: jest.fn(),
      resetAllColors: jest.fn(),
      setVisibility: jest.fn(),
      setModelOpacity: jest.fn(),
      setModelConfig: jest.fn(),
      setDisplayOptions: jest.fn(),
      loadModel: jest.fn(),
      unloadModel: jest.fn(),
      fitToView: jest.fn(),
      fitToSelection: jest.fn(),
    };
    viewerService = {
      getEntities: jest.fn().mockResolvedValue([]),
      getProperties: jest.fn().mockResolvedValue({ name: 'Pipe' }),
      initialize: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FederatedViewerPortService,
        { provide: Viewer3DFacade, useValue: facade },
        { provide: Viewer3DService, useValue: viewerService },
      ],
    });

    port = TestBed.inject(FederatedViewerPortService);
  });

  // ---------------------------------------------------------------------------
  // Identity translation
  // ---------------------------------------------------------------------------

  describe('identity translation', () => {
    it('mints composite ids in the tarball-compatible <fileId>.trb-<guid> shape', () => {
      expect(port.toCompositeId('SQgz3V1-Les', '2O2Fr$t4X7Zf8NOew3FLKI')).toBe(
        'SQgz3V1-Les.trb-2O2Fr$t4X7Zf8NOew3FLKI',
      );
    });

    it('round-trips composite ids, including file ids that contain hyphens', () => {
      const compositeId = port.toCompositeId('SQgz3V1-Les', 'guidA');
      expect(port.parseCompositeId(compositeId)).toEqual({ modelId: 'SQgz3V1-Les', guid: 'guidA' });
    });

    it('rejects malformed composite ids', () => {
      expect(port.parseCompositeId('no-separator-model.trb')).toBeUndefined(); // prefix lacks .trb suffix
      expect(port.parseCompositeId('missingsuffix-guidA')).toBeUndefined();
      expect(port.parseCompositeId('nodashatall')).toBeUndefined();
      expect(port.parseCompositeId('.trb-guidA')).toBeUndefined(); // empty model id
      expect(port.parseCompositeId('m1.trb-')).toBeUndefined(); // empty guid
    });

    it('groups composite ids into model-scoped GUID refs, skipping malformed ids', () => {
      expect(
        port.toRefs(['m1.trb-g1', 'm2.trb-gX', 'm1.trb-g2', 'garbage']),
      ).toEqual([
        { modelId: 'm1', guids: ['g1', 'g2'] },
        { modelId: 'm2', guids: ['gX'] },
      ]);
    });

    it('routes all-digit tokens to entityIds (legacy tarball-era composites)', () => {
      expect(port.toRefs(['m1.trb-379', 'm1.trb-42'])).toEqual([
        { modelId: 'm1', entityIds: [379, 42] },
      ]);
    });

    it('unions guids and legacy entityIds of the same model into one ref', () => {
      expect(port.toRefs(['m1.trb-g1', 'm1.trb-379', 'm2.trb-7'])).toEqual([
        { modelId: 'm1', guids: ['g1'], entityIds: [379] },
        { modelId: 'm2', entityIds: [7] },
      ]);
    });

    it('prefers runtime entityIds for GUID composites learned from selection reports', () => {
      facade.selection$.next([
        { modelId: 'm1', entities: [{ entityId: 379, guid: 'g1' }] },
      ]);

      expect(port.toRefs(['m1.trb-g1'])).toEqual([
        { modelId: 'm1', entityIds: [379] },
      ]);
    });

    it('flattens selection reports back to GUID composite ids', () => {
      expect(
        port.refsToCompositeIds([
          {
            modelId: 'm1',
            entities: [
              { entityId: 1, guid: 'g1' },
              { entityId: 2, guid: 'g2' },
            ],
          },
          { modelId: 'm2', entities: [{ entityId: 9, guid: 'gX' }] },
        ]),
      ).toEqual(['m1.trb-g1', 'm1.trb-g2', 'm2.trb-gX']);
    });
  });

  // ---------------------------------------------------------------------------
  // State streams
  // ---------------------------------------------------------------------------

  describe('selection$', () => {
    it('emits the viewer selection as composite ids', () => {
      let latest: string[] = [];
      port.selection$.subscribe((ids) => (latest = ids));

      facade.selection$.next([
        {
          modelId: 'm1',
          entities: [
            { entityId: 1, guid: 'g1' },
            { entityId: 2, guid: 'g2' },
          ],
        },
      ]);

      expect(latest).toEqual(['m1.trb-g1', 'm1.trb-g2']);
    });
  });

  // ---------------------------------------------------------------------------
  // Legacy alias cache (§8.3)
  // ---------------------------------------------------------------------------

  describe('resolveLegacyId', () => {
    it('learns numeric->GUID composite aliases from selection reports', () => {
      facade.selection$.next([
        {
          modelId: 'm1',
          entities: [
            { entityId: 379, guid: 'g1' },
            { entityId: 42, guid: 'g2' },
          ],
        },
      ]);

      expect(port.resolveLegacyId('m1.trb-379')).toBe('m1.trb-g1');
      expect(port.resolveLegacyId('m1.trb-42')).toBe('m1.trb-g2');
    });

    it('returns undefined for entities never seen in a selection report', () => {
      expect(port.resolveLegacyId('m1.trb-999')).toBeUndefined();
    });

    it('keeps aliases across model unload (entity ids are per-file deterministic)', () => {
      facade.selection$.next([
        { modelId: 'm1', entities: [{ entityId: 379, guid: 'g1' }] },
      ]);

      facade.loadedModelIds$.next(['m1']);
      facade.loadedModelIds$.next([]);

      expect(port.resolveLegacyId('m1.trb-379')).toBe('m1.trb-g1');
    });
  });

  describe('getLegacyAliases (eager migration)', () => {
    it('builds the full alias set from getEntities and seeds the alias cache', async () => {
      viewerService.getEntities.mockResolvedValue([
        { guid: 'g1', entityId: 379 },
        { guid: 'g2', entityId: 42 },
      ]);

      await expect(port.getLegacyAliases('m1')).resolves.toEqual([
        { from: 'm1.trb-379', to: 'm1.trb-g1' },
        { from: 'm1.trb-42', to: 'm1.trb-g2' },
      ]);
      expect(port.resolveLegacyId('m1.trb-379')).toBe('m1.trb-g1');
      expect(port.toRefs(['m1.trb-g1'])).toEqual([
        { modelId: 'm1', entityIds: [379] },
      ]);
    });

    it('suppresses later lazy newAliases$ emissions for the seeded pairs', async () => {
      viewerService.getEntities.mockResolvedValue([{ guid: 'g1', entityId: 379 }]);
      await port.getLegacyAliases('m1');

      const emissions: unknown[] = [];
      port.newAliases$.subscribe((aliases) => emissions.push(aliases));
      facade.selection$.next([
        { modelId: 'm1', entities: [{ entityId: 379, guid: 'g1' }] },
      ]);

      expect(emissions).toEqual([]);
    });

    it('resolves [] for a not-yet-indexed model (best-effort)', async () => {
      viewerService.getEntities.mockResolvedValue([]);

      await expect(port.getLegacyAliases('m1')).resolves.toEqual([]);
    });
  });

  describe('newAliases$', () => {
    it('emits first-time pairs only (repeat reports are deduped)', () => {
      const emissions: ReadonlyArray<{ from: string; to: string }>[] = [];
      port.newAliases$.subscribe((aliases) => emissions.push(aliases));

      facade.selection$.next([
        { modelId: 'm1', entities: [{ entityId: 379, guid: 'g1' }] },
      ]);
      // Same entity selected again plus one new -> only the new pair emits.
      facade.selection$.next([
        {
          modelId: 'm1',
          entities: [
            { entityId: 379, guid: 'g1' },
            { entityId: 42, guid: 'g2' },
          ],
        },
      ]);
      // Nothing new -> no emission at all.
      facade.selection$.next([
        { modelId: 'm1', entities: [{ entityId: 42, guid: 'g2' }] },
      ]);

      expect(emissions).toEqual([
        [{ from: 'm1.trb-379', to: 'm1.trb-g1' }],
        [{ from: 'm1.trb-42', to: 'm1.trb-g2' }],
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Project initialization
  // ---------------------------------------------------------------------------

  describe('ensureInitialized', () => {
    const params = { projectId: 'p1', accountId: '', region: 'us' };

    it('initializes the viewer project context on first call', () => {
      port.ensureInitialized(params);

      expect(viewerService.initialize).toHaveBeenCalledWith(params);
    });

    it('is idempotent per projectId (re-init would clear the remote load queues)', () => {
      port.ensureInitialized(params);
      port.ensureInitialized(params);

      expect(viewerService.initialize).toHaveBeenCalledTimes(1);
    });

    it('re-initializes when the project changes', () => {
      port.ensureInitialized(params);
      port.ensureInitialized({ ...params, projectId: 'p2' });

      expect(viewerService.initialize).toHaveBeenCalledTimes(2);
      expect(viewerService.initialize).toHaveBeenLastCalledWith({ ...params, projectId: 'p2' });
    });

    it('re-initializes after the viewer goes not-ready (dispose/detach/re-mount)', () => {
      facade.ready$.next(true);
      port.ensureInitialized(params);

      facade.ready$.next(false);
      facade.ready$.next(true);
      port.ensureInitialized(params);

      expect(viewerService.initialize).toHaveBeenCalledTimes(2);
    });
  });

  // ---------------------------------------------------------------------------
  // Command delegation
  // ---------------------------------------------------------------------------

  describe('command delegation', () => {
    it('setSelection / addToSelection translate composite ids to refs', () => {
      port.setSelection(['m1.trb-g1']);
      port.addToSelection(['m1.trb-g2']);

      expect(facade.setSelection).toHaveBeenCalledWith([{ modelId: 'm1', guids: ['g1'] }]);
      expect(facade.addToSelection).toHaveBeenCalledWith([{ modelId: 'm1', guids: ['g2'] }]);
    });

    it('clearSelection / resetAllColors / fitToSelection delegate directly', () => {
      port.clearSelection();
      port.resetAllColors();
      port.fitToSelection();

      expect(facade.clearSelection).toHaveBeenCalled();
      expect(facade.resetAllColors).toHaveBeenCalled();
      expect(facade.fitToSelection).toHaveBeenCalled();
    });

    it('colorize / resetColors / setVisibility translate and forward args', () => {
      port.colorize(['m1.trb-g1'], { color: '#FF0000', opacity: 0.5 });
      port.resetColors(['m1.trb-g1']);
      port.setVisibility(['m1.trb-g1'], false);

      expect(facade.colorize).toHaveBeenCalledWith([{ modelId: 'm1', guids: ['g1'] }], {
        color: '#FF0000',
        opacity: 0.5,
      });
      expect(facade.resetColors).toHaveBeenCalledWith([{ modelId: 'm1', guids: ['g1'] }]);
      expect(facade.setVisibility).toHaveBeenCalledWith([{ modelId: 'm1', guids: ['g1'] }], false);
    });

    it('model commands pass through untranslated (file ids)', () => {
      port.loadModel('m1', { fitToView: true });
      port.unloadModel('m1');
      port.setModelOpacity('m1', 0.3);
      port.setModelConfig('m1', { opacity: 0.3, selectable: false });

      expect(facade.loadModel).toHaveBeenCalledWith('m1', { fitToView: true });
      expect(facade.unloadModel).toHaveBeenCalledWith('m1');
      expect(facade.setModelOpacity).toHaveBeenCalledWith('m1', 0.3);
      expect(facade.setModelConfig).toHaveBeenCalledWith('m1', { opacity: 0.3, selectable: false });
    });

    it('setDisplayOptions delegates to the facade', () => {
      port.setDisplayOptions({ theme: 'dark', backgroundColor: '#111' });

      expect(facade.setDisplayOptions).toHaveBeenCalledWith({ theme: 'dark', backgroundColor: '#111' });
    });

    it('fitToView handles model id, composite ids, and no target', () => {
      port.fitToView('m1');
      expect(facade.fitToView).toHaveBeenLastCalledWith('m1', undefined);

      port.fitToView(['m1.trb-g1']);
      expect(facade.fitToView).toHaveBeenLastCalledWith([{ modelId: 'm1', guids: ['g1'] }], undefined);

      port.fitToView([]);
      expect(facade.fitToView).toHaveBeenLastCalledWith();

      port.fitToView();
      expect(facade.fitToView).toHaveBeenLastCalledWith();
    });

    it('fitToView forwards tightness opts for model and entity targets', () => {
      port.fitToView('m1', { tightness: 2 });
      expect(facade.fitToView).toHaveBeenLastCalledWith('m1', { tightness: 2 });

      port.fitToView(['m1.trb-g1'], { tightness: 1.5 });
      expect(facade.fitToView).toHaveBeenLastCalledWith([{ modelId: 'm1', guids: ['g1'] }], {
        tightness: 1.5,
      });
    });
  });

  // ---------------------------------------------------------------------------
  // Entities & properties
  // ---------------------------------------------------------------------------

  describe('getEntityIds', () => {
    it('builds composite ids from the contract getEntities', async () => {
      viewerService.getEntities.mockResolvedValue([
        { guid: 'g1', entityId: 1 },
        { guid: 'g2', entityId: 2 },
      ]);

      await expect(port.getEntityIds('m1')).resolves.toEqual(['m1.trb-g1', 'm1.trb-g2']);
      expect(viewerService.getEntities).toHaveBeenCalledWith('m1');
    });

    it('caches per model until the model unloads', async () => {
      viewerService.getEntities.mockResolvedValue([{ guid: 'g1', entityId: 1 }]);
      facade.loadedModelIds$.next(['m1']);

      await port.getEntityIds('m1');
      await port.getEntityIds('m1');
      expect(viewerService.getEntities).toHaveBeenCalledTimes(1);

      // Model unloads -> cache dropped -> next call re-queries.
      facade.loadedModelIds$.next([]);
      await port.getEntityIds('m1');
      expect(viewerService.getEntities).toHaveBeenCalledTimes(2);
    });

    it('does NOT cache an empty result (model may not be indexed yet)', async () => {
      viewerService.getEntities.mockResolvedValue([]);

      await expect(port.getEntityIds('m1')).resolves.toEqual([]);
      await port.getEntityIds('m1');

      expect(viewerService.getEntities).toHaveBeenCalledTimes(2);
    });
  });

  describe('getProperties', () => {
    it('parses the composite id and queries the service', async () => {
      await expect(port.getProperties('m1.trb-g1')).resolves.toEqual({ name: 'Pipe' });
      expect(viewerService.getProperties).toHaveBeenCalledWith('m1', 'g1');
    });

    it('returns undefined for malformed composite ids', () => {
      expect(port.getProperties('garbage')).toBeUndefined();
      expect(viewerService.getProperties).not.toHaveBeenCalled();
    });
  });
});
