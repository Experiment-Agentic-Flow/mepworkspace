import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ConnectViewerComponent, workspaceAPI } from './connect-viewer.component';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { EmbedAPI, UIAPI, ViewerAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';

describe('ConnectViewerComponent', () => {
  let component: ConnectViewerComponent;
  let fixture: ComponentFixture<ConnectViewerComponent>;
  let stateService: ConnectViewerStateService;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jest.SpyInstance;
  let quantityTakeoffApiStub = MockService(QuantityTakeoffApi, {
    objects3DIdentifiers$: of([{
      connectFileId: undefined,
      modelIndices: [1, 2, 3],
    } as unknown as Objects3DIdentifier]),
  });
  beforeEach(async () => {
    const connectViewerConfigStub: ConnectViewerConfig = {
      trimbleConnectEnvironment: 'stage',
    };

    const embedAPI: EmbedAPI = {
      setTokens: jest.fn().mockName('TrimbleWorkspaceAPI.embed.setTokens').mockReturnValue(Promise.resolve(true)),
      initFileExplorer: jest.fn().mockName('TrimbleWorkspaceAPI.embed.initFileExplorer')
        .mockReturnValue(Promise.resolve(true)),
      initProjectList: jest.fn().mockName('TrimbleWorkspaceAPI.embed.initProjectList'),
      configFileExplorer: jest.fn().mockName('TrimbleWorkspaceAPI.embed.configFileExplorer')
        .mockReturnValue(Promise.resolve(true)),
      init3DViewer: jest.fn().mockName('TrimbleWorkspaceAPI.embed.init3DViewer').mockReturnValue(Promise.resolve(true)),
    };

    const uiAPI: UIAPI = {
      getUI: jest.fn().mockName('TrimbleWorkspaceAPI.ui.getUI'),
      setUI: jest.fn().mockName('TrimbleWorkspaceAPI.ui.setUI'),
      setMenu: jest.fn().mockName('TrimbleWorkspaceAPI.ui.setMenu'),
      setActiveMenuItem: jest.fn().mockName('TrimbleWorkspaceAPI.ui.setActiveMenuItem'),
    };

    const viewerAPI: ViewerAPI = {
      setSelection: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setSelection'),
      activateTool: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.activateTool'),
      addIcon: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.addIcon'),
      addSectionPlane: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.addSectionPlane'),
      addTrimbimModel: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.addTrimbimModel'),
      convertToObjectRuntimeIds: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.convertToObjectRuntimeIds'),
      convertToObjectIds: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.convertToObjectIds'),
      getCamera: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getCamera'),
      getColoredObjects: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getColoredObjects'),
      getIcon: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getIcon'),
      getLayers: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getLayers'),
      getLoadedModel: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getLoadedModel'),
      getModels: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getModels'),
      getObjectProperties: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getObjectProperties'),
      getObjects: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getObjects'),
      getPresentation: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getPresentation'),
      getSectionPlanes: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getSectionPlanes'),
      getSelection: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getSelection'),
      getSnapshot: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getSnapshot'),
      getTrimbimModels: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getTrimbimModels'),
      placeModel: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.placeModel'),
      removeIcon: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.removeIcon'),
      removeSectionPlanes: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.removeSectionPlanes'),
      removeTrimbimModel: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.removeTrimbimModel'),
      reset: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.reset'),
      setCamera: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setCamera'),
      setObjectState: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setObjectState'),
      setOpacity: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setOpacity'),
      setAccessTokens: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setAccessTokens'),
      setLayersVisibility: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setLayersVisibility'),
      toggleModel: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.toggleModel'),
      toggleModelVersion: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.toggleModelVersion'),
      getSettings: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.getSettings'),
      setSettings: jest.fn().mockName('TrimbleWorkspaceAPI.viewer.setSettings'),
    };

    trimbleWorkspaceAPI = { embed: embedAPI, ui: uiAPI, viewer: viewerAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = jest.spyOn(workspaceAPI, 'connect').mockImplementation(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });

    stateService = MockService(ConnectViewerStateService, {
      accessToken$: of('testToken'),
      selectedProjectId$: of('connectProjectId'),
      selectedConnectFileId$: of('connectFileId'),
      allModels$: of([]),
      selectedEstimateId$: of('estimateId'),
    });
    
    await TestBed.configureTestingModule({
      declarations: [ConnectViewerComponent],
      providers: [
        { provide: ConnectViewerStateService, useValue: stateService },
        { provide: ConnectViewerConfig, useValue: connectViewerConfigStub },
        { provide: QuantityTakeoffApi, useValue: quantityTakeoffApiStub },
        provideZoneChangeDetection()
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
      versionId: undefined,
    });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.ToDos', state: 'hidden' });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.Clashes', state: 'hidden' });
  }));
  it('should set token and initialize 3D viewer on Trimble WorkspaceAPI with selected Model', fakeAsync(() => {
    stateService.allModels$ = of([
      {
        id: 'modelId',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: 'name',
          versionNumber: 1,
          isModelConverted: false,
          uploadedAt: '1/1/21',
          thumbnailPath: 'thumbnailPath',
        },
        versions: [],
      },
    ]);
    fixture.detectChanges();
    tick();
    expect(workspaceAPI.connect).toHaveBeenCalled();
    expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
    expect(trimbleWorkspaceAPI.embed.init3DViewer).toHaveBeenCalledWith({
      projectId: 'connectProjectId',
      modelId: component.modelId,
      versionId: component.versionId,
    });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.ToDos', state: 'hidden' });
    expect(trimbleWorkspaceAPI.ui.setUI).toHaveBeenCalledWith({ name: 'DetailsPanel.Clashes', state: 'hidden' });
  }));
  it('should process Trimble WorkspaceAPI event callback', () => {
    createComponent(false);
    fixture.detectChanges();
    const connectArgs = workspaceAPIConnectSpy.mock.lastCall;
    connectArgs[1]();
    expect(workspaceAPI.connect).toHaveBeenCalled();
  });
  it('should not call setSelection when objects3DIdentifiers$ does not emit', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jest.fn().mockName('connectViewer');
    quantityTakeoffApiStub.objects3DIdentifiers$ = EMPTY;

    // Act
    component.ngOnInit();
    tick();

    // Assert
    expect(trimbleWorkspaceAPI.viewer.setSelection).not.toHaveBeenCalled();
    expect(component.connectViewer).not.toHaveBeenCalled();
  }));

  it('should call setSelection with correct parameters when connectFileId is not null', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jest.fn().mockName('connectViewer');
    stateService.selectedConnectFileId$ = of('reference-id');
    stateService.allModels$ = of([{  
    id: 'modelId',
    estimateId: 'estimateId',
    status: '1',
    groupingDefinition: [],
    selectedItemTypes: [],
    activeProperties: [],
    activeVersion: {
      connectVersionId: '1',
      connectFileId: 'reference-id', 
      name: 'name',
      versionNumber: 1,
      isModelConverted: false,
      uploadedAt: '1/1/21',
      thumbnailPath: 'thumbnailPath',
    },
    versions: [],
  }]);
    quantityTakeoffApiStub.objects3DIdentifiers$ = of([{
      connectFileId: 'reference-id',
      modelIndices: [1, 2, 3],
    } as Objects3DIdentifier]);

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

  it('should call setSelection with modelId if connectFileId is undefined', fakeAsync(() => {
    // Arrange
    component.wsApi = trimbleWorkspaceAPI;
    component.connectViewer = jest.fn().mockName('connectViewer');
    stateService.allModels$ = of([
      {
        id: 'modelId',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: 'name',
          versionNumber: 1,
          isModelConverted: false,
          uploadedAt: '1/1/21',
          thumbnailPath: 'thumbnailPath',
        },
        versions: [],
      },
    ]);
    quantityTakeoffApiStub.objects3DIdentifiers$ = of([{
      connectFileId: undefined,
      modelIndices: [1, 2, 3],
    } as unknown as Objects3DIdentifier]);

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
    component.connectViewer = jest.fn().mockName('connectViewer');
    stateService.selectedConnectFileId$ = of('reference-id');
    stateService.allModels$ = of([{
    id: 'modelId',
    estimateId: 'estimateId',
    status: '1',
    groupingDefinition: [],
    selectedItemTypes: [],
    activeProperties: [],
    activeVersion: {
      connectVersionId: '1',
      connectFileId: 'reference-id',
      name: 'name',
      versionNumber: 1,
      isModelConverted: false,
      uploadedAt: '1/1/21',
      thumbnailPath: 'thumbnailPath',
    },
    versions: [],
  }]);
    quantityTakeoffApiStub.objects3DIdentifiers$ = of([{
      connectFileId: 'reference-id',
      modelIndices: undefined,
    } as unknown as Objects3DIdentifier]);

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

  describe('highlight3DElement', () => {
    const mock = jest.fn();
    beforeEach(() => {
      createComponent();
      component.wsApi = trimbleWorkspaceAPI;
      (trimbleWorkspaceAPI.viewer.setSelection as jest.Mock).mockReturnValue(Promise.resolve());
    });

    it('should set the highlight parameters from objects3DIdentifiers', async () => {
      expect.hasAssertions();
      const expectedConnectFileId = 'RefId';
      component.modelId = expectedConnectFileId;

      await component.highlight3DElement([{ connectFileId: expectedConnectFileId, modelIndices: [1, 2] }]);

      expect(trimbleWorkspaceAPI.viewer.setSelection as jest.Mock).toHaveBeenCalledWith(
        { modelObjectIds: [{ modelId: expectedConnectFileId, objectRuntimeIds: [1, 2] }] },
        'set'
      );
    });

    it('should use modelId as fallback when connectFileId is not provided', async () => {
      expect.hasAssertions();
      const modelId = 'modelId';
      component.modelId = modelId;

      await component.highlight3DElement([{ connectFileId: undefined, modelIndices: undefined } as unknown as Objects3DIdentifier]);

      expect(trimbleWorkspaceAPI.viewer.setSelection as jest.Mock).toHaveBeenCalledWith(
        { modelObjectIds: [{ modelId, objectRuntimeIds: [] }] },
        'set'
      );
    });
  })

  describe('accessToken$', () => {
    const accessToken$ = new Subject<string>();
    beforeEach(() => {
      stateService.accessToken$ = accessToken$;
      component.ngOnInit();
      (trimbleWorkspaceAPI.embed.setTokens as jest.Mock).mock.calls.length = 0;
      component.wsApi = trimbleWorkspaceAPI;
    });
    it('should set connectToken and call setTokens on wsApi whenever accessToken$ emits a value', async () => {
      const token = 'New Token';
      
      accessToken$.next(token)
  
      expect(component.connectToken).toBe(token);
      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: token });
    });

    it('should not call setTokens on wsApi when wsApi is undefined', async () => {
      const token = 'New Token';
      component.wsApi = undefined;
      
      accessToken$.next(token)
  
      expect(component.connectToken).toBe(token);
      expect(trimbleWorkspaceAPI.embed.setTokens).not.toHaveBeenCalled();
    });
  });
});
