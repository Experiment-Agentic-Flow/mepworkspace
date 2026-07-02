jest.mock('@module-federation/runtime', () => ({
  init: jest.fn(),
  loadRemote: jest.fn(),
}));

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Viewer3DDataAccessConfig } from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { init, loadRemote } from '@module-federation/runtime';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { Viewer3DComponent } from './fabui-3d-viewer.component';

const mockInit = init as jest.Mock;
const mockLoadRemote = loadRemote as jest.Mock;

describe('Viewer3DComponent', () => {
  let fixture: ComponentFixture<Viewer3DComponent>;
  let component: Viewer3DComponent;
  let mockAuthFacade: Partial<MepAuthenticateFacade>;
  let mockConfig: Partial<Viewer3DDataAccessConfig>;

  const initComponent = () => {
    fixture = TestBed.createComponent(Viewer3DComponent);
    component = fixture.componentInstance;
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    mockAuthFacade = { token$: EMPTY };
    mockConfig = { corsaApiUrl: '', remoteEntry: 'https://test.example.com/mf-manifest.json' };

    mockLoadRemote.mockResolvedValue({ default: jest.fn() });

    await TestBed.configureTestingModule({
      imports: [Viewer3DComponent],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: Viewer3DDataAccessConfig, useValue: mockConfig },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fixture?.destroy();
  });

  it('should create the component', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('Dependency Injection', () => {
    it('should inject MepAuthenticateFacade', () => {
      initComponent();
      expect(component.authFacade).toBe(mockAuthFacade);
    });
  });

  describe('Module Federation initialization', () => {
    it('should call init with the remote entry from Viewer3DDataAccessConfig', () => {
      // Arrange
      mockConfig.remoteEntry = 'https://custom.example.com/mf-manifest.json';

      // Act
      initComponent();

      // Assert
      expect(mockInit).toHaveBeenCalledWith({
        name: 'mf-host',
        remotes: [{ name: 'fab-3d-provider', entry: 'https://custom.example.com/mf-manifest.json', type: 'esm' }],
        shared: {},
      });
    });

    it('should call loadRemote with the correct remote module path', () => {
      // Act
      initComponent();

      // Assert
      expect(mockLoadRemote).toHaveBeenCalledWith('fab-3d-provider/fab-3d-wc', { from: 'runtime' });
    });

    it('should invoke the default export when loadRemote resolves', fakeAsync(() => {
      // Arrange
      const mockDefault = jest.fn();
      mockLoadRemote.mockResolvedValue({ default: mockDefault });

      // Act
      initComponent();
      tick();

      // Assert
      expect(mockDefault).toHaveBeenCalled();
    }));

    it('should log a success message when loadRemote resolves', fakeAsync(() => {
      // Arrange
      jest.spyOn(console, 'log').mockImplementation(() => {});

      // Act
      initComponent();
      tick();

      // Assert
      expect(console.log).toHaveBeenCalledWith('Module Federation loaded successfully', expect.anything());
    }));

    it('should log an error message when init throws', () => {
      // Arrange
      jest.spyOn(console, 'error').mockImplementation(() => {});
      const initError = new Error('init failed');
      mockInit.mockImplementation(() => { throw initError; });

      // Act
      initComponent();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error initializing Fab 3D Viewer Module Federation',
        initError,
      );
    });

    it('should still create the component when init throws', () => {
      // Arrange
      jest.spyOn(console, 'error').mockImplementation(() => {});
      mockInit.mockImplementation(() => { throw new Error('init failed'); });

      // Act
      initComponent();

      // Assert
      expect(component).toBeTruthy();
    });

    it('should log a failure message when loadRemote rejects', fakeAsync(() => {
      // Arrange
      jest.spyOn(console, 'log').mockImplementation(() => {});
      mockLoadRemote.mockRejectedValue(new Error('load failed'));

      // Act
      initComponent();
      tick();

      // Assert
      expect(console.log).toHaveBeenCalledWith('Module Federation failed', expect.any(Error));
    }));

    it('should still create the component when loadRemote rejects', fakeAsync(() => {
      // Arrange
      jest.spyOn(console, 'log').mockImplementation(() => {});
      mockLoadRemote.mockRejectedValue(new Error('load failed'));

      // Act
      initComponent();
      tick();

      // Assert
      expect(component).toBeTruthy();
    }));
  });

  describe('Template rendering', () => {
    it('should render the trb-fab-3d-viewer custom element', () => {
      // Act
      initComponent();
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

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer.authToken).toBe('test-token');
    }));

    it('should update authToken when token$ emits a new value', fakeAsync(() => {
      // Arrange
      const tokenSubject = new BehaviorSubject<string | undefined>('initial-token');
      mockAuthFacade.token$ = tokenSubject.asObservable();
      initComponent();
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Act
      tokenSubject.next('updated-token');
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer.authToken).toBe('updated-token');
    }));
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
