import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModelFileVersionSelectorComponent } from './model-file-version-selector.component';
import { ModelsService } from '@hcworkspace/livecount/models/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FILE_TYPE, FOLDER_TYPE, ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import {
  ConnectFileVersion,
  FileProcessingStatus,
  Model3D,
  ProcessedStatusCode,
  VersionTreeNode,
} from '@hcworkspace/livecount/models/model';
import { BehaviorSubject, of } from 'rxjs';
import { signal } from '@angular/core';
import { MockModule, MockService } from 'ng-mocks';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxTemplateModule, DxTooltipModule, DxTreeViewModule } from 'devextreme-angular';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { RouterTestingModule } from '@angular/router/testing';

jest.mock('@hcworkspace/shared/platform/project-files/util', () => ({
  ...jest.requireActual('@hcworkspace/shared/platform/project-files/util'),
  mapToConnectFileOrFolderItems: jest.fn(),
  excludeFilesAndEmptyFoldersAndSortByName: jest.fn((items: any[]) => items),
}));

describe('ModelFileVersionSelectorComponent', () => {
  let component: ModelFileVersionSelectorComponent;
  let fixture: ComponentFixture<ModelFileVersionSelectorComponent>;
  let modelsServiceMock: ModelsService;
  let projectsApiMock: ProjectsApi;
  let featureFlagsApiMock: FeatureFlagsApi;
  let estimatesApiMock: EstimatesApi;
  let customerApiMock: CustomerApi;
  let modelsFacadeMock: ModelsFacade;
  let models$: BehaviorSubject<Model3D[]>;
  let filesAndFolders$: BehaviorSubject<any[]>;
  let selectedProject$: BehaviorSubject<any>;

  const mockProject = { id: 'project-1', name: 'Test Project', rootId: 'root-folder-1', currentUserRole: 'admin' };

  const mockFileItem: ConnectFileOrFolderItem = {
    id: 'file-1',
    name: 'model.ifc',
    parentId: 'root-folder-1',
    type: FILE_TYPE,
    selected: false,
    isAdded: false,
    icon: '',
    expanded: false,
    versionId: 'v1',
    revision: 1,
  };

  const mockVersions: ConnectFileVersion[] = [
    { id: 'file-1', versionId: 'v1', name: 'model.ifc', revision: 2 },
    { id: 'file-1', versionId: 'v2', name: 'model.ifc', revision: 1 },
  ];

  const mockSingleVersion: ConnectFileVersion[] = [{ id: 'file-1', versionId: 'v1', name: 'model.ifc', revision: 1 }];

  beforeEach(() => {
    filesAndFolders$ = new BehaviorSubject<any[]>([]);
    selectedProject$ = new BehaviorSubject(mockProject);
    models$ = new BehaviorSubject<Model3D[]>([]);

    modelsServiceMock = MockService(ModelsService, {
      getFileVersions: jest.fn().mockReturnValue(of(mockSingleVersion)),
      getFileProcessingStatus: jest.fn().mockReturnValue(of({ fileId: 'file-1', status: ProcessedStatusCode })),
      loadConnectFileThumbnail: jest.fn().mockResolvedValue(new Blob(['thumb'], { type: 'image/png' })),
    });

    projectsApiMock = MockService(ProjectsApi, {
      selectedProject$,
      selectedProject: signal(mockProject),
      filesAndFolders$,
      getFilesAndFolders: jest.fn(),
    });

    featureFlagsApiMock = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    estimatesApiMock = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimate-1'),
    });

    customerApiMock = MockService(CustomerApi, {
      selectedCustomerId: signal('customer-1'),
    });

    modelsFacadeMock = MockService(ModelsFacade, {
      models$,
    });

    (mapToConnectFileOrFolderItems as jest.Mock).mockReturnValue([mockFileItem]);

    TestBed.configureTestingModule({
      imports: [
        ModelFileVersionSelectorComponent,
        MockModule(SharedPlatformProjectFilesFeatureModule),
        MockModule(SharedUserInterfaceMepInfographicModule),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        MockModule(DxTreeViewModule),
        MockModule(DxTemplateModule),
        MockModule(DxTooltipModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { defaultLang: 'en', availableLangs: ['en'] },
        }),
        RouterTestingModule,
      ],
      providers: [
        { provide: ModelsService, useValue: modelsServiceMock },
        { provide: ProjectsApi, useValue: projectsApiMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: CustomerApi, useValue: customerApiMock },
        { provide: ModelsFacade, useValue: modelsFacadeMock },
      ],
    });

    fixture = TestBed.createComponent(ModelFileVersionSelectorComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call getFilesAndFolders when initialized', () => {
      const projectsApi = TestBed.inject(ProjectsApi);
      fixture.detectChanges();
      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
    });
  });

  describe('activateFolder', () => {
    it('should emit the folderId on activeFolderId$', () => {
      const emittedValues: string[] = [];
      component.activeFolderId$.subscribe((id) => emittedValues.push(id));

      component.activateFolder('folder-123');

      expect(emittedValues).toEqual(['folder-123']);
    });
  });

  describe('rootFolderId$', () => {
    it('should emit the root folder id from selected project', (done) => {
      component.rootFolderId$.subscribe((rootId) => {
        expect(rootId).toEqual('root-folder-1');
        done();
      });
    });
  });

  describe('modelFiles$', () => {
    it('should emit only FILE_TYPE items', (done) => {
      fixture.detectChanges();
      component.modelFiles$.subscribe((files) => {
        expect(files.every((f) => f.type === FILE_TYPE)).toBe(true);
        done();
      });
    });
  });

  describe('modelFolders$', () => {
    it('should emit only FOLDER_TYPE items including the root folder', (done) => {
      fixture.detectChanges();
      component.modelFolders$.subscribe((folders) => {
        expect(folders.every((f) => f.type === FOLDER_TYPE)).toBe(true);
        done();
      });
    });
  });

  describe('filesVersionsTreeNodes$ (versioning disabled)', () => {
    it('should build single-version tree nodes when versioning is disabled', fakeAsync(() => {
      fixture.detectChanges();

      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(modelsServiceMock.getFileProcessingStatus).toHaveBeenCalledWith('file-1', 'v1', 'trb');
      expect(treeNodes).toBeDefined();
      expect(treeNodes.length).toBe(1);
      expect(treeNodes[0].id).toEqual('v1');
      expect(treeNodes[0].description).toEqual('model.ifc');
      expect(treeNodes[0].isDisabled).toBe(false);
    }));

    it('should disable file when processing status is not ProcessedStatusCode', fakeAsync(() => {
      fixture.detectChanges();

      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: 50 } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(treeNodes[0].isDisabled).toBe(true);
    }));
  });

  describe('filesVersionsTreeNodes$ (versioning enabled)', () => {
    it('should build multi-version tree nodes when versioning is enabled and multiple versions exist', fakeAsync(() => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));

      // Re-create to pick up the new flag value
      fixture = TestBed.createComponent(ModelFileVersionSelectorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      (modelsServiceMock.getFileVersions as jest.Mock).mockReturnValue(of(mockVersions));
      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(modelsServiceMock.getFileVersions).toHaveBeenCalledWith('file-1');
      expect(treeNodes).toBeDefined();
      expect(treeNodes.length).toBe(1);
      // Multi-version: parent node with items
      expect(treeNodes[0].items).toBeDefined();
      expect(treeNodes[0].items.length).toBe(2);
      expect(treeNodes[0].items[0].id).toEqual('v1');
      expect(treeNodes[0].items[1].id).toEqual('v2');
    }));
  });

  describe('isLoadingTreeNodes$', () => {
    it('should emit true initially before files resolve', fakeAsync(() => {
      fixture.detectChanges();

      const loadingValues: boolean[] = [];
      component.isLoadingTreeNodes$.subscribe((loading) => {
        loadingValues.push(loading);
      });

      component.activateFolder('root-folder-1');
      tick();

      // First emission is loading=true (startWith), then loading=false once resolved
      expect(loadingValues[0]).toBe(true);
    }));
  });

  describe('empty folder handling', () => {
    it('should emit empty nodes with loading false when folder has no files', fakeAsync(() => {
      fixture.detectChanges();

      let treeNodes = [] as any[];
      let isLoading = true;

      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });
      component.isLoadingTreeNodes$.subscribe((loading) => {
        isLoading = loading;
      });

      // Activate a folder that contains no files (no mockFileItem has this parentId)
      component.activateFolder('empty-folder-id');
      tick();

      expect(treeNodes).toEqual([]);
      expect(isLoading).toBe(false);
      expect(modelsServiceMock.getFileProcessingStatus).not.toHaveBeenCalled();
    }));
  });

  describe('folder tree nodes cache', () => {
    it('should not refetch when revisiting the same folder', fakeAsync(() => {
      fixture.detectChanges();

      let treeNodes: any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      const callCountAfterFirst = (modelsServiceMock.getFileProcessingStatus as jest.Mock).mock.calls.length;

      component.activateFolder('root-folder-1');
      tick();

      // Should not have made additional calls
      expect((modelsServiceMock.getFileProcessingStatus as jest.Mock).mock.calls.length).toBe(callCountAfterFirst);
    }));
  });

  describe('onFileVersionSelected', () => {
    it('should emit modelFileVersionSelected with file promise and context ids', fakeAsync(() => {
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.modelFileVersionSelected, 'emit');

      const node: VersionTreeNode = {
        id: 'v1',
        description: 'model.ifc',
        versionName: 'model.ifc',
        fileId: 'file-1',
        isAdded: false,
        isDisabled: false,
      };

      component.onFileVersionSelected(node);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      const emittedArg = emitSpy.mock.calls[0][0] as NonNullable<(typeof emitSpy.mock.calls)[0][0]>;
      expect(emittedArg.allFilesPromises.length).toBe(1);
      expect(emittedArg.selectedEstimateId).toEqual('estimate-1');
      expect(emittedArg.selectedProjectId).toEqual('project-1');
      expect(emittedArg.selectedCustomerId).toEqual('customer-1');
    }));

    it('should resolve the file promise with blob and metadata from loadConnectFileThumbnail', async () => {
      fixture.detectChanges();

      const mockBlob = new Blob(['thumb'], { type: 'image/png' });
      (modelsServiceMock.loadConnectFileThumbnail as jest.Mock).mockResolvedValue(mockBlob);

      const emitSpy = jest.spyOn(component.modelFileVersionSelected, 'emit');

      const node: VersionTreeNode = {
        id: 'v1',
        description: 'model.ifc',
        versionName: 'model.ifc',
        fileId: 'file-1',
        isAdded: false,
        isDisabled: false,
      };

      component.onFileVersionSelected(node);

      const emittedArg = emitSpy.mock.calls[0][0] as NonNullable<(typeof emitSpy.mock.calls)[0][0]>;
      const result = await emittedArg.allFilesPromises[0];

      expect(modelsServiceMock.loadConnectFileThumbnail).toHaveBeenCalledWith('file-1', 'v1');
      expect(result).toEqual({
        blob: mockBlob,
        fileName: 'model.ifc',
        connectFileId: 'file-1',
        versionId: 'v1',
      });
    });
  });

  describe('documentManagerRouteLink', () => {
    it('should point to the attachments route', () => {
      expect(component.documentManagerRouteLink).toEqual('/attachments');
    });
  });

  describe('mapToTreeNodes isAdded handling', () => {
    const mockModel = {
      id: 'model-1',
      estimateId: 'estimate-1',
      status: 'complete',
      activeProperties: [],
      groupingDefinition: [],
      selectedItemTypes: [],
      activeVersion: {
        connectFileId: 'file-1',
        connectVersionId: 'v1',
        name: 'model.ifc',
        versionNumber: 1,
        isModelConverted: true,
        uploadedAt: '2026-01-01',
      },
      versions: [],
    } as Model3D;

    it('should set isAdded to true on single-version node when model is already loaded', fakeAsync(() => {
      models$.next([mockModel]);
      fixture.detectChanges();

      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(treeNodes.length).toBe(1);
      expect(treeNodes[0].isAdded).toBe(true);
    }));

    it('should set isAdded to false on single-version node when no matching model is loaded', fakeAsync(() => {
      models$.next([]);
      fixture.detectChanges();

      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(treeNodes.length).toBe(1);
      expect(treeNodes[0].isAdded).toBe(false);
    }));

    it('should set isAdded per version in multi-version nodes based on matching connectVersionId', fakeAsync(() => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));

      // Model loaded with version v1 active
      models$.next([mockModel]);

      fixture = TestBed.createComponent(ModelFileVersionSelectorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      (modelsServiceMock.getFileVersions as jest.Mock).mockReturnValue(of(mockVersions));
      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      expect(treeNodes.length).toBe(1);
      const parentNode = treeNodes[0];
      // v1 matches mockModel.activeVersion.connectVersionId
      expect(parentNode.items[0].isAdded).toBe(true);
      // v2 does not match
      expect(parentNode.items[1].isAdded).toBe(false);
    }));

    it('should set isAdded to false for all multi-version items when no models are loaded', fakeAsync(() => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));

      models$.next([]);

      fixture = TestBed.createComponent(ModelFileVersionSelectorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      (modelsServiceMock.getFileVersions as jest.Mock).mockReturnValue(of(mockVersions));
      (modelsServiceMock.getFileProcessingStatus as jest.Mock).mockReturnValue(
        of({ fileId: 'file-1', status: ProcessedStatusCode } as FileProcessingStatus)
      );

      let treeNodes = [] as any[];
      component.filesVersionsTreeNodes$.subscribe((nodes) => {
        treeNodes = nodes;
      });

      component.activateFolder('root-folder-1');
      tick();

      const parentNode = treeNodes[0];
      expect(parentNode.items[0].isAdded).toBe(false);
      expect(parentNode.items[1].isAdded).toBe(false);
    }));
  });
});
