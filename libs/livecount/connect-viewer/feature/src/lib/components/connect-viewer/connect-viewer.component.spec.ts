import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ConnectViewerComponent, workspaceAPI } from './connect-viewer.component';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { EmbedAPI, UIAPI, ViewerAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';

describe('ConnectViewerComponent', () => {
  let component: ConnectViewerComponent;
  let fixture: ComponentFixture<ConnectViewerComponent>;
  let stateService: ConnectViewerStateService;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jasmine.Spy;
  let quantityTakeoffApiStub = MockService(QuantityTakeoffApi, {
    objects3DToHighlight$: of({
      referenceId: undefined,
      modelIndices: [1, 2, 3],
    } as Objects3DIdentifier),
  });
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

    const viewerAPI: ViewerAPI = {
      setSelection: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setSelection'),
      activateTool: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.activateTool'),
      addIcon: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.addIcon'),
      addSectionPlane: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.addSectionPlane'),
      addTrimbimModel: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.addTrimbimModel'),
      convertToObjectRuntimeIds: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.convertToObjectRuntimeIds'),
      convertToObjectIds: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.convertToObjectIds'),
      getCamera: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getCamera'),
      getColoredObjects: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getColoredObjects'),
      getIcon: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getIcon'),
      getLayers: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getLayers'),
      getLoadedModel: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getLoadedModel'),
      getModels: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getModels'),
      getObjectProperties: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getObjectProperties'),
      getObjects: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getObjects'),
      getPresentation: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getPresentation'),
      getSectionPlanes: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getSectionPlanes'),
      getSelection: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getSelection'),
      getSnapshot: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getSnapshot'),
      getTrimbimModels: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getTrimbimModels'),
      placeModel: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.placeModel'),
      removeIcon: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.removeIcon'),
      removeSectionPlanes: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.removeSectionPlanes'),
      removeTrimbimModel: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.removeTrimbimModel'),
      reset: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.reset'),
      setCamera: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setCamera'),
      setObjectState: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setObjectState'),
      setOpacity: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setOpacity'),
      setAccessTokens: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setAccessTokens'),
      setLayersVisibility: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setLayersVisibility'),
      toggleModel: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.toggleModel'),
      toggleModelVersion: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.toggleModelVersion'),
      getSettings: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.getSettings'),
      setSettings: jasmine.createSpy('TrimbleWorkspaceAPI.viewer.setSettings'),
    };

    trimbleWorkspaceAPI = { embed: embedAPI, ui: uiAPI, viewer: viewerAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = spyOn(workspaceAPI, 'connect').and.callFake(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });

    stateService = MockService(ConnectViewerStateService, {
      accessToken$: of('testToken'),
      selectedProjectId$: of('connectProjectId'),
      selectedConnectFileId$: of('connectFileId'),
      allModels$: of([]),
      selectedEstimateId$: of('estimateId'),
    });

    spyOnAllFunctions(stateService);
    await TestBed.configureTestingModule({
      declarations: [ConnectViewerComponent],
      providers: [
        { provide: ConnectViewerStateService, useValue: stateService },
        { provide: ConnectViewerConfig, useValue: connectViewerConfigStub },
        { provide: QuantityTakeoffApi, useValue: quantityTakeoffApiStub },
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
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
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
  it('should return early if objects3DToHighlight is undefined', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jasmine.createSpy('connectViewer');
    quantityTakeoffApiStub.objects3DToHighlight$ = undefined;

    // Act
    component.ngOnInit();
    tick();

    // Assert
    expect(trimbleWorkspaceAPI.viewer.setSelection).not.toHaveBeenCalled();
    expect(component.connectViewer).not.toHaveBeenCalled();
  }));

  it('should call setSelection with correct parameters when referenceId is not null', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jasmine.createSpy('connectViewer');
    quantityTakeoffApiStub.objects3DToHighlight$ = of({
      referenceId: 'reference-id',
      modelIndices: [1, 2, 3],
    } as Objects3DIdentifier);

    // Act
    component.ngOnInit();
    tick();

    // Assert
    expect(trimbleWorkspaceAPI.viewer.setSelection).toHaveBeenCalledWith(
      {
        modelObjectIds: [
          {
            modelId: 'reference-id',
            objectRuntimeIds: [1, 2, 3],
          },
        ],
      },
      'set'
    );
    expect(component.connectViewer).not.toHaveBeenCalled();
  }));

  it('should call setSelection with modelId if referenceId is undefined', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jasmine.createSpy('connectViewer');
    stateService.allModels$ = of([
      {
        id: 'modelId',
        estimateId: 'estimateId',
        connectFileId: 'connectFileId',
        name: 'name',
        thumbnailPath: 'thumbnailPath',
        createdDate: '1/1/21',
        status: '1',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
      },
    ]);
    quantityTakeoffApiStub.objects3DToHighlight$ = of({
      referenceId: undefined,
      modelIndices: [1, 2, 3],
    } as Objects3DIdentifier);

    // Act
    component.ngOnInit();
    tick();

    // Assert
    expect(trimbleWorkspaceAPI.viewer.setSelection).toHaveBeenCalledWith(
      {
        modelObjectIds: [
          {
            modelId: 'connectFileId',
            objectRuntimeIds: [1, 2, 3],
          },
        ],
      },
      'set'
    );
    expect(component.connectViewer).not.toHaveBeenCalled();
  }));
  it('should call setSelection with empty array if modelIndices is undefined', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jasmine.createSpy('connectViewer');
    quantityTakeoffApiStub.objects3DToHighlight$ = of({
      referenceId: 'reference-id',
      modelIndices: undefined,
    } as Objects3DIdentifier);

    // Act
    component.ngOnInit();
    tick();

    // Assert
    expect(trimbleWorkspaceAPI.viewer.setSelection).toHaveBeenCalledWith(
      {
        modelObjectIds: [
          {
            modelId: 'reference-id',
            objectRuntimeIds: [],
          },
        ],
      },
      'set'
    );
    expect(component.connectViewer).not.toHaveBeenCalled();
  }));

  it('should set projectId on selectedProjectId$ subscription', () => {
    createComponent(false);
    fixture.detectChanges();
    const projectId = 'projectId';
    stateService.selectedProjectId$ = of(projectId);
    component.ngOnInit();
    expect(component.projectId).toBe(projectId);
  });
});
