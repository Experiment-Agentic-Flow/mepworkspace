// Mock ONLY the MF loader from the barrel; everything else stays real.
jest.mock('@hcworkspace/fabui/viewer3D/data-access', () => ({
  ...jest.requireActual('@hcworkspace/fabui/viewer3D/data-access'),
  loadFab3DRemote: jest.fn(),
}));

import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  loadFab3DRemote,
  Viewer3DDataAccessConfig,
  Viewer3DService,
} from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { FederatedViewerHostComponent } from './federated-viewer-host.component';

const mockLoadFab3DRemote = loadFab3DRemote as jest.Mock;

describe('FederatedViewerHostComponent', () => {
  let fixture: ComponentFixture<FederatedViewerHostComponent>;
  let component: FederatedViewerHostComponent;
  let mockViewerService: Viewer3DService;

  const initComponent = (): void => {
    fixture = TestBed.createComponent(FederatedViewerHostComponent);
    component = fixture.componentInstance;
  };

  const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(async () => {
    jest.resetAllMocks();
    mockLoadFab3DRemote.mockResolvedValue(undefined);
    mockViewerService = MockService(Viewer3DService, {
      attach: jest.fn(),
      detach: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [FederatedViewerHostComponent],
      providers: [
        { provide: MepAuthenticateFacade, useValue: MockService(MepAuthenticateFacade, { token$: EMPTY }) },
        { provide: Viewer3DService, useValue: mockViewerService },
        {
          provide: Viewer3DDataAccessConfig,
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
