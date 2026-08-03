// Mock ONLY the MF loader from the barrel; everything else stays real.
jest.mock('@hcworkspace/fabui/bill-of-materials/data-access', () => ({
  ...jest.requireActual('@hcworkspace/fabui/bill-of-materials/data-access'),
  loadFab3DRemote: jest.fn(),
}));

import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  loadFab3DRemote,
  BillOfMaterialsDataAccessConfig,
  BillOfMaterialsService,
} from '@hcworkspace/fabui/bill-of-materials/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { FederatedViewerPortService } from '../../services/federated-viewer-port.service';
import { FederatedViewerHostComponent } from './federated-viewer-host.component';

const mockLoadFab3DRemote = loadFab3DRemote as jest.Mock;

describe('FederatedViewerHostComponent', () => {
  let fixture: ComponentFixture<FederatedViewerHostComponent>;
  let component: FederatedViewerHostComponent;
  let mockViewerService: BillOfMaterialsService;
  let portStreams: {
    ready$: BehaviorSubject<boolean>;
    selection$: BehaviorSubject<string[]>;
    loadedModelIds$: BehaviorSubject<string[]>;
    lastError$: BehaviorSubject<{ modelId: string; error: string } | null>;
  };

  const initComponent = (): void => {
    fixture = TestBed.createComponent(FederatedViewerHostComponent);
    component = fixture.componentInstance;
  };

  const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(async () => {
    jest.resetAllMocks();
    mockLoadFab3DRemote.mockResolvedValue(undefined);
    mockViewerService = MockService(BillOfMaterialsService, {
      attach: jest.fn(),
      detach: jest.fn(),
    });
    portStreams = {
      ready$: new BehaviorSubject<boolean>(false),
      selection$: new BehaviorSubject<string[]>([]),
      loadedModelIds$: new BehaviorSubject<string[]>([]),
      lastError$: new BehaviorSubject<{ modelId: string; error: string } | null>(null),
    };

    await TestBed.configureTestingModule({
      imports: [FederatedViewerHostComponent],
      providers: [
        { provide: MepAuthenticateFacade, useValue: MockService(MepAuthenticateFacade, { token$: EMPTY }) },
        { provide: BillOfMaterialsService, useValue: mockViewerService },
        { provide: FederatedViewerPortService, useValue: portStreams },
        {
          provide: BillOfMaterialsDataAccessConfig,
          useValue: { corsaApiUrl: '', remoteEntry: 'https://design.example.com/mf-manifest.json' },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('load()', () => {
    it('should load the MF remote from the configured remote entry', async () => {
      initComponent();
      await flush();

      expect(mockLoadFab3DRemote).toHaveBeenCalledWith('https://design.example.com/mf-manifest.json');
      expect(component.status()).toBe('ready');
    });

    it('should NOT initialize a project or load models (driven by the adapter, not this host)', async () => {
      const initializeSpy = jest.spyOn(mockViewerService, 'initialize');
      const loadModelSpy = jest.spyOn(mockViewerService, 'loadModel');
      initComponent();
      await flush();

      expect(initializeSpy).not.toHaveBeenCalled();
      expect(loadModelSpy).not.toHaveBeenCalled();
    });

    it('should set status to error when the remote fails to load', async () => {
      // Let the constructor's load succeed, then exercise the error path via an
      // explicit load() call (rejecting the constructor-initiated load trips the
      // zone testing environment).
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await flush();

      mockLoadFab3DRemote.mockRejectedValue(new Error('boom'));
      await component.load();

      expect(component.status()).toBe('error');
    });

    it('retry() should attempt the load again', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await flush();

      mockLoadFab3DRemote.mockRejectedValueOnce(new Error('first fail'));
      await component.load();
      expect(component.status()).toBe('error');

      mockLoadFab3DRemote.mockResolvedValue(undefined);
      component.retry();
      await flush();

      expect(component.status()).toBe('ready');
    });
  });

  describe('port stream relays', () => {
    it('emits viewerReady on ready rising edges only', () => {
      initComponent();
      const emissions: void[] = [];
      component.viewerReady.subscribe(() => emissions.push(undefined));

      portStreams.ready$.next(true);
      portStreams.ready$.next(true); // no change - distinct
      portStreams.ready$.next(false); // falling edge - no emit
      portStreams.ready$.next(true); // re-ready - emit again

      expect(emissions).toHaveLength(2);
    });

    it('relays selection changes as composite ids', () => {
      initComponent();
      let latest: string[] = [];
      component.selectionChanged.subscribe((ids) => (latest = ids));

      portStreams.selection$.next(['m1.trb-g1', 'm1.trb-g2']);

      expect(latest).toEqual(['m1.trb-g1', 'm1.trb-g2']);
    });

    it('emits modelLoaded once per newly loaded model, re-arming after unload', () => {
      initComponent();
      const loaded: string[] = [];
      component.modelLoaded.subscribe((id) => loaded.push(id));

      portStreams.loadedModelIds$.next(['m1']);
      portStreams.loadedModelIds$.next(['m1', 'm2']); // only m2 is new
      portStreams.loadedModelIds$.next(['m2']); // m1 unloaded
      portStreams.loadedModelIds$.next(['m1', 'm2']); // m1 re-loaded

      expect(loaded).toEqual(['m1', 'm2', 'm1']);
    });

    it('relays model errors, skipping the initial null', () => {
      initComponent();
      const errors: Array<{ modelId: string; error: string }> = [];
      component.modelError.subscribe((error) => errors.push(error));

      portStreams.lastError$.next({ modelId: 'm1', error: 'boom' });

      expect(errors).toEqual([{ modelId: 'm1', error: 'boom' }]);
    });
  });

  describe('element binding', () => {
    it('should attach the viewer service to the rendered element once ready', async () => {
      initComponent();
      await flush();
      fixture.detectChanges();

      expect(mockViewerService.attach).toHaveBeenCalled();
    });

    it('should detach the viewer service on destroy', async () => {
      initComponent();
      await flush();

      fixture.destroy();

      expect(mockViewerService.detach).toHaveBeenCalled();
    });
  });
});
