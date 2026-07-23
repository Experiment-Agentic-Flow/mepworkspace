// The loader now lives in the data-access barrel; mock ONLY it, keep everything
// else in the barrel real (service class, config token, contract, region helper).
jest.mock('@hcworkspace/fabui/viewer3D/data-access', () => ({
  ...jest.requireActual('@hcworkspace/fabui/viewer3D/data-access'),
  loadFab3DRemote: jest.fn(),
}));

import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import {
  loadFab3DRemote,
  Viewer3DDataAccessConfig,
  Viewer3DFacade,
  Viewer3DService,
} from '@hcworkspace/fabui/viewer3D/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { Viewer3DComponent } from './fabui-3d-viewer.component';

const mockLoadFab3DRemote = loadFab3DRemote as jest.Mock;

describe('Viewer3DComponent', () => {
  let fixture: ComponentFixture<Viewer3DComponent>;
  let component: Viewer3DComponent;
  let mockAuthFacade: MepAuthenticateFacade;
  let mockViewerService: Viewer3DService;
  let mockViewer3DFacade: Viewer3DFacade;
  let mockConfig: Viewer3DDataAccessConfig;
  let readySubject: BehaviorSubject<boolean>;

  const initComponent = () => {
    fixture = TestBed.createComponent(Viewer3DComponent);
    component = fixture.componentInstance;
  };

  /** Set the standard project context inputs and signal the remote as ready. */
  const wireReady = (
    overrides: { tcProjectId?: string; region?: string; accountId?: string; modelIds?: string[] } = {}
  ) => {
    fixture.componentRef.setInput('tcProjectId', overrides.tcProjectId ?? 'NwfkX8DwJto');
    fixture.componentRef.setInput('region', overrides.region ?? 'northAmerica');
    fixture.componentRef.setInput('accountId', overrides.accountId ?? '');
    fixture.componentRef.setInput('modelIds', overrides.modelIds ?? []);
    readySubject.next(true);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    readySubject = new BehaviorSubject<boolean>(false);

    mockAuthFacade = MockService(MepAuthenticateFacade, { token$: EMPTY });
    mockViewerService = MockService(Viewer3DService, {
      attach: jest.fn(),
      detach: jest.fn(),
      initialize: jest.fn(),
    });
    mockViewer3DFacade = MockService(Viewer3DFacade, {
      ready$: readySubject,
      loadModel: jest.fn(),
      unloadModel: jest.fn(),
    });
    mockConfig = MockService(Viewer3DDataAccessConfig, {
      corsaApiUrl: '',
      remoteEntry: 'https://test.example.com/mf-manifest.json',
    });

    mockLoadFab3DRemote.mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [
        Viewer3DComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              viewer3D: {
                viewer: {
                  loading: 'Loading 3D viewer',
                  error: '3D viewer failed to load',
                },
                retry: 'Retry',
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: Viewer3DDataAccessConfig, useValue: mockConfig },
        { provide: Viewer3DService, useValue: mockViewerService },
        { provide: Viewer3DFacade, useValue: mockViewer3DFacade },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it('should create the component', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('load()', () => {
    it('should set status to loading immediately when load is called', () => {
      // Arrange
      mockLoadFab3DRemote.mockReturnValue(new Promise(() => undefined));

      // Act
      initComponent();

      // Assert
      expect(component.status()).toBe('loading');
    });

    it('should call loadFab3DRemote with the configured remote entry', async () => {
      // Act
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Assert
      expect(mockLoadFab3DRemote).toHaveBeenCalledWith('https://test.example.com/mf-manifest.json');
    });

    it('should set status to ready when loadFab3DRemote resolves', async () => {
      // Act
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Assert
      expect(component.status()).toBe('ready');
    });

    it('should set status to error when loadFab3DRemote rejects', async () => {
      // Arrange — let constructor's load() succeed, then test the error path directly
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Act — call load() directly with a rejecting mock
      mockLoadFab3DRemote.mockRejectedValue(new Error('load failed'));
      await component.load();

      // Assert
      expect(component.status()).toBe('error');
    });

    it('should log an error when loadFab3DRemote rejects', async () => {
      // Arrange
      const error = new Error('load failed');
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Act
      mockLoadFab3DRemote.mockRejectedValue(error);
      await component.load();

      // Assert
      expect(console.error).toHaveBeenCalledWith('Fab 3D Viewer remote failed to load', error);
    });

    it('should still create the component when loadFab3DRemote rejects', async () => {
      // Arrange
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Act
      mockLoadFab3DRemote.mockRejectedValue(new Error('load failed'));
      await component.load();

      // Assert
      expect(component).toBeTruthy();
    });
  });

  describe('retry()', () => {
    it('should call load again and set status to ready on success', async () => {
      // Arrange — first load fails (called directly after construction)
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));
      mockLoadFab3DRemote.mockRejectedValue(new Error('first fail'));
      await component.load();
      expect(component.status()).toBe('error');

      // Act — retry with success mock
      mockLoadFab3DRemote.mockResolvedValue(undefined);
      component.retry();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Assert
      expect(component.status()).toBe('ready');
    });
  });

  describe('viewer wiring (inputs -> initialize / load)', () => {
    it('does not initialize until the remote signals ready', () => {
      // Act — inputs present but ready$ still false
      initComponent();
      fixture.componentRef.setInput('tcProjectId', 'NwfkX8DwJto');
      fixture.componentRef.setInput('region', 'northAmerica');
      fixture.detectChanges();

      // Assert
      expect(mockViewerService.initialize).not.toHaveBeenCalled();
    });

    it('does not initialize when ready but no project id is supplied', () => {
      // Act
      initComponent();
      readySubject.next(true);
      fixture.detectChanges();

      // Assert
      expect(mockViewerService.initialize).not.toHaveBeenCalled();
    });

    it('initializes with the input project id and mapped region once ready', () => {
      // Act
      initComponent();
      wireReady({ tcProjectId: 'NwfkX8DwJto', region: 'northAmerica', accountId: '' });

      // Assert — region 'northAmerica' maps to the TC code 'us'
      expect(mockViewerService.initialize).toHaveBeenCalledWith({
        projectId: 'NwfkX8DwJto',
        accountId: '',
        region: 'us',
      });
    });

    it('loads the input model ids through the facade (NgRx command path)', () => {
      // Act
      initComponent();
      wireReady({ modelIds: ['L77YfEZOtSs', 'ABC123'] });

      // Assert — commands go through the facade, not the service directly.
      expect(mockViewer3DFacade.loadModel).toHaveBeenCalledWith('L77YfEZOtSs');
      expect(mockViewer3DFacade.loadModel).toHaveBeenCalledWith('ABC123');
    });

    it('loads newly added models and unloads removed ones when modelIds changes', () => {
      // Arrange
      initComponent();
      wireReady({ modelIds: ['m1', 'm2'] });
      (mockViewer3DFacade.loadModel as jest.Mock).mockClear();

      // Act
      fixture.componentRef.setInput('modelIds', ['m2', 'm3']);
      fixture.detectChanges();

      // Assert
      expect(mockViewer3DFacade.loadModel).toHaveBeenCalledWith('m3');
      expect(mockViewer3DFacade.loadModel).not.toHaveBeenCalledWith('m2');
      expect(mockViewer3DFacade.unloadModel).toHaveBeenCalledWith('m1');
    });

    it('does not re-initialize when the project context is unchanged', () => {
      // Arrange
      initComponent();
      wireReady({ modelIds: ['m1'] });
      expect(mockViewerService.initialize).toHaveBeenCalledTimes(1);

      // Act — only the model set changes
      fixture.componentRef.setInput('modelIds', ['m1', 'm2']);
      fixture.detectChanges();

      // Assert
      expect(mockViewerService.initialize).toHaveBeenCalledTimes(1);
    });
  });

  describe('Template rendering', () => {
    it('should show a loading message when status is loading', () => {
      // Act — set signal directly so no async is needed
      initComponent();
      component.status.set('loading');
      fixture.detectChanges();

      // Assert
      const statusEl = fixture.nativeElement.querySelector('.viewer-status');
      expect(statusEl?.textContent).toContain('Loading 3D viewer');
    });

    it('should show an error message when status is error', () => {
      // Act
      initComponent();
      component.status.set('error');
      fixture.detectChanges();

      // Assert
      const statusEl = fixture.nativeElement.querySelector('.viewer-status');
      expect(statusEl?.textContent).toContain('3D viewer failed to load');
    });

    it('should show a retry button when status is error', () => {
      // Act
      initComponent();
      component.status.set('error');
      fixture.detectChanges();

      // Assert
      const retryBtn = fixture.nativeElement.querySelector('button[type="button"]');
      expect(retryBtn?.textContent?.trim()).toBe('Retry');
    });

    it('should render the trb-fab-3d-viewer element when status is ready', () => {
      // Act
      initComponent();
      component.status.set('ready');
      fixture.detectChanges();

      // Assert
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer).toBeTruthy();
    });

    it('should bind authToken to the resolved token$ value via async pipe', fakeAsync(() => {
      // Arrange
      const tokenSubject = new BehaviorSubject<string | undefined>('test-token');
      mockAuthFacade.token$ = tokenSubject.asObservable();
      initComponent();
      component.status.set('ready');
      fixture.detectChanges();

      // Act
      flushMicrotasks();
      fixture.detectChanges();

      // Assert
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer?.authToken).toBe('test-token');
    }));

    it('should update authToken when token$ emits a new value', fakeAsync(() => {
      // Arrange
      const tokenSubject = new BehaviorSubject<string | undefined>('initial-token');
      mockAuthFacade.token$ = tokenSubject.asObservable();
      initComponent();
      component.status.set('ready');
      fixture.detectChanges();
      flushMicrotasks();
      fixture.detectChanges();

      // Act
      tokenSubject.next('updated-token');
      flushMicrotasks();
      fixture.detectChanges();

      // Assert
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer?.authToken).toBe('updated-token');
    }));
  });

  describe('destroy', () => {
    it('should detach the viewer service when the component is destroyed', async () => {
      // Arrange
      initComponent();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Act
      fixture.destroy();

      // Assert
      expect(mockViewerService.detach).toHaveBeenCalled();
    });

    it('should not initialize after destroy even if the viewer signals ready later', () => {
      // Arrange — project context set, but not yet ready
      initComponent();
      fixture.componentRef.setInput('tcProjectId', 'NwfkX8DwJto');
      fixture.componentRef.setInput('region', 'northAmerica');
      fixture.detectChanges();

      // Act — destroy, then let the (next mount's) ready fire
      fixture.destroy();
      readySubject.next(true);

      // Assert — the dead mount's effect must not command the controller
      expect(mockViewerService.initialize).not.toHaveBeenCalled();
      expect(mockViewer3DFacade.loadModel).not.toHaveBeenCalled();
    });
  });

  describe('Component metadata', () => {
    it('should have the correct selector', () => {
      const metadata = (Viewer3DComponent as any).ɵcmp;
      expect(metadata.selectors[0][0]).toBe('fabui-3d-viewer');
    });

    it('should be a standalone component', () => {
      const metadata = (Viewer3DComponent as any).ɵcmp;
      expect(metadata.standalone).toBe(true);
    });
  });
});
