import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ConnectViewerComponent, workspaceAPI } from './connect-viewer.component';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { EmbedAPI, UIAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

describe('Connect3DViewerComponent', () => {
  let component: ConnectViewerComponent;
  let fixture: ComponentFixture<ConnectViewerComponent>;
  let stateService: ConnectViewerStateService;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jasmine.Spy;
  beforeEach(async () => {
    const connectViewerConfigStub: ConnectViewerConfig = {
      trimbleConnectEnvironment: 'stage',
    };

    const embedAPI: EmbedAPI = {
      setTokens: jasmine.createSpy('TrimbleWorkspaceAPI.embed.setTokens').and.returnValue(Promise.resolve(true)),
      initFileExplorer: jasmine
        .createSpy('TrimbleWorkspaceAPI.embed.initFileExplorer')
        .and.returnValue(Promise.resolve(true)),
      initProjectList: jasmine.createSpy('TrimbleWorkspaceAPI.embed.initProjectList'),
      configFileExplorer: jasmine
        .createSpy('TrimbleWorkspaceAPI.embed.configFileExplorer')
        .and.returnValue(Promise.resolve(true)),
      init3DViewer: jasmine.createSpy('TrimbleWorkspaceAPI.embed.init3DViewer').and.returnValue(Promise.resolve(true)),
    };

    const uiAPI: UIAPI = {
      getUI: jasmine.createSpy('TrimbleWorkspaceAPI.ui.getUI'),
      setUI: jasmine.createSpy('TrimbleWorkspaceAPI.ui.setUI'),
      setMenu: jasmine.createSpy('TrimbleWorkspaceAPI.ui.setMenu'),
      setActiveMenuItem: jasmine.createSpy('TrimbleWorkspaceAPI.ui.setActiveMenuItem'),
    };
    trimbleWorkspaceAPI = { embed: embedAPI, ui: uiAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = spyOn(workspaceAPI, 'connect').and.callFake(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });

    stateService = MockService(ConnectViewerStateService, {
      accessToken$: of('testToken'),
      selectedProjectId$: of('connectProjectId'),
      selectedModelConnectFileId$: of('modelId'),
      allModels$: of([]),
      selectedEstimateId$: of('estimateId'),
    });
    spyOnAllFunctions(stateService);
    await TestBed.configureTestingModule({
      declarations: [ConnectViewerComponent],
      providers: [
        { provide: ConnectViewerStateService, useValue: stateService },
        { provide: ConnectViewerConfig, useValue: connectViewerConfigStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(ConnectViewerComponent);
    component = fixture.componentInstance;

    if (detectChanges) {
      fixture.detectChanges();
    }
  }
  it('should create', () => {
    const config = TestBed.inject(ConnectViewerConfig);
    config.trimbleConnectEnvironment = 'prod';
    createComponent();
    expect(component).toBeTruthy();
  });
  it('should set token and initialize 3D viewer on Trimble WorkspaceAPI', fakeAsync(() => {
    createComponent();
    tick();
    expect(workspaceAPI.connect).toHaveBeenCalled();
    expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
    expect(trimbleWorkspaceAPI.embed.init3DViewer).toHaveBeenCalledWith({
      projectId: 'connectProjectId',
      modelId: undefined,
    });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.ToDos', state: 'hidden' });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.Clashes', state: 'hidden' });
  }));
  it('should set token and initialize 3D viewer on Trimble WorkspaceAPI with selected Model', fakeAsync(() => {
    stateService.allModels$ = of([
      {
        id: 'modelId',
        estimateId: 'estimateId',
        connectFileId: 'connectFileId',
        name: 'name',
        thumbnailPath: 'thumbnailPath',
        createdDate: '1/1/21',
        status: '1',
      },
    ]);
    fixture.detectChanges();
    createComponent();
    tick();
    expect(workspaceAPI.connect).toHaveBeenCalled();
    expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
    expect(trimbleWorkspaceAPI.embed.init3DViewer).toHaveBeenCalledWith({
      projectId: 'connectProjectId',
      modelId: component.modelId,
    });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.ToDos', state: 'hidden' });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.Clashes', state: 'hidden' });
  }));
  it('should process Trimble WorkspaceAPI event callback', () => {
    createComponent(false);
    fixture.detectChanges();
    const connectArgs = workspaceAPIConnectSpy.calls.mostRecent().args;
    connectArgs[1]();
    expect(workspaceAPI.connect).toHaveBeenCalled();
  });
});
