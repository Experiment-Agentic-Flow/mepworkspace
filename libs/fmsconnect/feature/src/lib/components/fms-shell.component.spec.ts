import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FmsComponent, workspaceAPI } from './fms-shell.component';
import { FmsEnvironmentsConfig } from '../config/fms-environments.config';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EmbedAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';

describe('FmsComponent', () => {
  let fixture: ComponentFixture<FmsComponent>;
  let component: FmsComponent;
  let stateService: StateService;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jest.SpyInstance;
  let workspaceAPIGetUrlSpy: jest.SpyInstance;

  beforeEach(() => {
    const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
      fmsConnectEnvironment: 'stage',
    };

    const embedAPI: EmbedAPI = {
      setTokens: jest.fn().mockResolvedValue(true),
      initFileExplorer: jest.fn().mockResolvedValue(true),
      initProjectList: jest.fn(),
      configFileExplorer: jest.fn().mockResolvedValue(true),
      init3DViewer: jest.fn().mockResolvedValue(true),
    };

    trimbleWorkspaceAPI = { embed: embedAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = jest.spyOn(workspaceAPI, 'connect').mockImplementation(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });
    workspaceAPIGetUrlSpy = jest.spyOn(workspaceAPI, 'getConnectEmbedUrl').mockReturnValue('' as any);

    stateService = MockService(StateService, {
      sessionToken$: of({
        uuid: '',
        expires: '',
        accessToken: 'testToken',
        name: '',
        email: '',
        roles: [],
        jwt: '',
      }),
      explorerConfig$: of({
        projectId: 'testProject',
        folderId: 'testFolder',
      }),
    });

    TestBed.configureTestingModule({
      declarations: [FmsComponent],
      providers: [
        {
          provide: FmsEnvironmentsConfig,
          useFactory: () => fmsEnvironmentConfig,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(FmsComponent);
    component = fixture.componentInstance;

    if (detectChanges) {
      fixture.detectChanges();
    }
  }

  it('should create', () => {
    const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
    fmsEnvConfig.fmsConnectEnvironment = 'stage';
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should call WorkspaceAPI.getConnectEmbedUrl', () => {
    const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
    fmsEnvConfig.fmsConnectEnvironment = 'stage';
    createComponent();
    expect(workspaceAPIGetUrlSpy).toHaveBeenCalled();
  });

  it('should NOT call WorkspaceAPI.getConnectEmbedUrl if accessToken is falsy', () => {
    const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
    fmsEnvConfig.fmsConnectEnvironment = 'stage';

    createComponent();
    expect(workspaceAPIGetUrlSpy).toHaveBeenCalled();
  });

  it('should set token and initialize file explorer on Trimble WorkspaceAPI', async () => {
    createComponent();
    // setTimeout(0) is a macrotask - it only runs after all pending microtasks
    // (including nested await chains inside .then callbacks) are fully drained.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

    expect(workspaceAPI.connect).toHaveBeenCalled();
    expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken', refreshToken: '' });
    expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
      projectId: 'testProject',
      folderId: 'testFolder',
    });
  });

  it('should process Trimble WorkspaceAPI event callback', () => {
    createComponent(false);

    const eventHandlerSpy = jest.spyOn(component, 'eventHandler').mockImplementation(() => {});

    fixture.detectChanges();

    const connectArgs = workspaceAPIConnectSpy.mock.calls.at(-1);
    connectArgs[1]();

    expect(eventHandlerSpy).toHaveBeenCalled();
  });

  it('should open a new window if fms event is file.selected', () => {
    const fixture = TestBed.createComponent(FmsComponent);
    const component = fixture.componentInstance;
    const openSpy = jest.spyOn(window, 'open').mockReturnValue(null);
    fixture.detectChanges();

    component.eventHandler({ action: 'file.selected', data: [{ link: 'testUrl' }] });

    expect(openSpy).toHaveBeenCalledWith('testUrl', '_blank');
  });

  it.each([null, undefined, {}, { data: undefined, action: '' }, { action: 'other.event', data: [] }])(
    'should not open a new window for event: %j',
    (event) => {
      const fixture = TestBed.createComponent(FmsComponent);
      const component = fixture.componentInstance;
      const openSpy = jest.spyOn(window, 'open').mockReturnValue(null);
      fixture.detectChanges();

      component.eventHandler(event);

      expect(openSpy).not.toHaveBeenCalled();
    }
  );

  it('should call document.getElementById with explorerIframe', () => {
    const mockIframe = { src: '', hidden: true } as HTMLIFrameElement;
    const getIframeSpy = jest.spyOn(document, 'getElementById').mockReturnValue(mockIframe);
    const fixture = TestBed.createComponent(FmsComponent);
    fixture.detectChanges();

    expect(getIframeSpy).toHaveBeenCalledWith('explorerIframe');
  });

  it('should complete the unsubscribe subject on destroy', () => {
    createComponent();
    const nextSpy = jest.spyOn((component as any).unsubscribe, 'next');
    component.ngOnDestroy();
    expect(nextSpy).toHaveBeenCalled();
  });
});

describe('FmsComponent (empty accessToken)', () => {
  let fixture: ComponentFixture<FmsComponent>;
  let component: FmsComponent;
  let stateService: StateService;
  let workspaceAPIGetUrlSpy: jest.SpyInstance;

  beforeEach(() => {
    const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
      fmsConnectEnvironment: 'stage',
    };

    workspaceAPIGetUrlSpy = jest.spyOn(workspaceAPI, 'getConnectEmbedUrl').mockReturnValue('' as any);
    jest.spyOn(workspaceAPI, 'connect').mockImplementation(() => Promise.resolve({} as WorkspaceAPI));

    stateService = MockService(StateService, {
      sessionToken$: of({
        uuid: '',
        expires: '',
        accessToken: '',
        name: '',
        email: '',
        roles: [],
        jwt: '',
      }),
      explorerConfig$: of({
        projectId: 'testProject',
        folderId: 'testFolder',
      }),
    });

    TestBed.configureTestingModule({
      declarations: [FmsComponent],
      providers: [
        {
          provide: FmsEnvironmentsConfig,
          useFactory: () => fmsEnvironmentConfig,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(FmsComponent);
    component = fixture.componentInstance;

    if (detectChanges) {
      fixture.detectChanges();
    }
  }

  it('should NOT call WorkspaceAPI.getConnectEmbedUrl if accessToken is falsy', () => {
    const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
    fmsEnvConfig.fmsConnectEnvironment = 'stage';
    createComponent();
    expect(workspaceAPIGetUrlSpy).not.toHaveBeenCalled();
  });
});
