import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { ConnectFileVersion } from '@hcworkspace/shared/platform/projects/model';
import { FileTreeNode, FileWithVersions } from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { firstValueFrom, of } from 'rxjs';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { ModelFileVersionSelectorComponent } from './model-file-version-selector.component';

describe('ModelFileVersionSelectorComponent', () => {
  let component: ModelFileVersionSelectorComponent;
  let fixture: ComponentFixture<ModelFileVersionSelectorComponent>;
  let isVersioningEnabled: boolean;

  const featureFlagsApiStub = {
    getFlagStatus: jest.fn(() => () => isVersioningEnabled),
  };

  beforeEach(async () => {
    isVersioningEnabled = false;
    featureFlagsApiStub.getFlagStatus.mockClear();

    await TestBed.configureTestingModule({
      imports: [
        ModelFileVersionSelectorComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            'modelsFeature/en': {},
            'projectFilesFeature/en': {},
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    })
    .overrideComponent(ModelFileVersionSelectorComponent, {
      remove: {
        imports: [
          SharedPlatformProjectFilesFeatureModule,
          SharedUserInterfaceMepInfographicModule,
        ],
      },
      add: {
        imports: [
          MockModule(SharedPlatformProjectFilesFeatureModule),
          MockModule(SharedUserInterfaceMepInfographicModule),
        ],
      },
    })
    .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ModelFileVersionSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  function buildFile(overrides: Partial<FileWithVersions> = {}): FileWithVersions {
    return {
      id: 'file-1',
      name: 'model.ifc',
      parentId: 'folder-1',
      type: FILE_TYPE,
      selected: false,
      isAdded: false,
      icon: '',
      expanded: false,
      versionId: 'v1',
      ...overrides,
    } as FileWithVersions;
  }

  function buildFolder(overrides: Partial<FileWithVersions> = {}): FileWithVersions {
    return {
      id: 'folder-1',
      name: 'Folder 1',
      parentId: '',
      type: FOLDER_TYPE,
      selected: false,
      isAdded: false,
      icon: '',
      expanded: false,
      ...overrides,
    } as FileWithVersions;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should call getFlagStatus with LC_3DQTO_ModelVersions', () => {
    createComponent();
    expect(featureFlagsApiStub.getFlagStatus).toHaveBeenCalledWith('LC_3DQTO_ModelVersions');
  });

  describe('filesOrFolders input', () => {
    it('should push filesOrFolders into filesOrFolders$ when input changes', async () => {
      createComponent();

      const files = [buildFile(), buildFolder()];
      fixture.componentRef.setInput('filesOrFolders', files);
      fixture.detectChanges(); // Trigger change detection to flush signal to toObservable

      const result = await firstValueFrom(component.filesOrFolders$);
      expect(result).toEqual(files);
    });


    it('should not update filesOrFolders$ when a different input changes', async () => {
      createComponent();

      const initialFiles = [buildFile()];
      fixture.componentRef.setInput('filesOrFolders', initialFiles);
      fixture.detectChanges(); 

      // Now trigger a change for a different input
      fixture.componentRef.setInput('rootFolderId', 'new-root');
      fixture.detectChanges();

      const result = await firstValueFrom(component.filesOrFolders$);
      expect(result).toEqual(initialFiles);
    });
  });

  describe('activateFolder', () => {
    it('should update activeFolderId$', async () => {
      createComponent();

      component.activateFolder('folder-123');

      const folderId = await firstValueFrom(component.activeFolderId$);
      expect(folderId).toBe('folder-123');
    });
  });

  describe('projectIsEmpty$', () => {
    it('should return true when there are no files', async () => {
      createComponent();

      fixture.componentRef.setInput('filesOrFolders', [buildFolder()]);
      fixture.detectChanges(); 

      const isEmpty = await firstValueFrom(component.projectIsEmpty$);
      expect(isEmpty).toBe(true);
    });

    it('should return false when there are files', async () => {
      createComponent();

      fixture.componentRef.setInput('filesOrFolders', [buildFile(), buildFolder()]);
      fixture.detectChanges();

      const isEmpty = await firstValueFrom(component.projectIsEmpty$);
      expect(isEmpty).toBe(false);
    });
  });

  describe('activeFiles$', () => {
    it('should return only files matching the active folder', async () => {
      createComponent();

      const file1 = buildFile({ id: 'f1', parentId: 'folder-A' });
      const file2 = buildFile({ id: 'f2', parentId: 'folder-B' });
      const folder = buildFolder({ id: 'folder-A' });

      fixture.componentRef.setInput('filesOrFolders', [file1, file2, folder]);
      component.activateFolder('folder-A');
      fixture.detectChanges(); 

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([file1]);
    });

    it('should return empty array when no files match active folder', async () => {
      createComponent();

      const file1 = buildFile({ id: 'f1', parentId: 'folder-A' });
      fixture.componentRef.setInput('filesOrFolders', [file1]);
      component.activateFolder('folder-B');
      fixture.detectChanges(); 

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([]);
    });

    it('should exclude folders from active files', async () => {
      createComponent();

      const file1 = buildFile({ id: 'f1', parentId: 'root' });
      const folder = buildFolder({ id: 'sub-folder', parentId: 'root' });

      fixture.componentRef.setInput('filesOrFolders', [file1, folder]);
      component.activateFolder('root');
      fixture.detectChanges(); 

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([file1]);
    });
  });

  describe('treeItems$', () => {
    it('should build file-leaf nodes when versioning is disabled', async () => {
      isVersioningEnabled = false;
      createComponent();

      const file = buildFile({ id: 'f1', name: 'model.ifc', parentId: '' });
      fixture.componentRef.setInput('filesOrFolders', [file]);
      fixture.detectChanges(); 

      const items = await firstValueFrom(component.treeItems$);
      expect(items).toEqual([
        expect.objectContaining({
          id: 'f1',
          text: 'model.ifc',
          nodeType: 'file-leaf',
          items: undefined,
        }),
      ]);
    });

    it('should build file-leaf nodes when versioning is enabled but file has no versions', async () => {
      isVersioningEnabled = true;
      createComponent();

      const file = buildFile({ id: 'f1', name: 'model.ifc', parentId: '', versions: undefined });
      fixture.componentRef.setInput('filesOrFolders', [file]);
      fixture.detectChanges(); 

      const items = await firstValueFrom(component.treeItems$);
      expect(items).toEqual([
        expect.objectContaining({
          id: 'f1',
          nodeType: 'file-leaf',
        }),
      ]);
    });

    it('should build file-parent nodes with version children when versioning is enabled and file has versions', async () => {
      isVersioningEnabled = true;
      createComponent();

      const versions: ConnectFileVersion[] = [
        { id: 'f1', versionId: 'v1', name: 'model.ifc', revision: 1 },
        { id: 'f1', versionId: 'v2', name: 'model.ifc', revision: 2 },
      ];
      const versionedFile = buildFile({
        id: 'f1',
        name: 'model.ifc',
        parentId: '',
        versions,
        versionsLoaded$: of(buildFile({ id: 'f1', name: 'model.ifc', parentId: '', versions })),
      });
      
      fixture.componentRef.setInput('filesOrFolders', [versionedFile]);
      fixture.detectChanges(); 

      const items = await firstValueFrom(component.treeItems$);
      expect(items[0].nodeType).toBe('file-parent');
      expect(items[0].items).toHaveLength(2);
      expect(items[0].items![0]).toEqual(
        expect.objectContaining({
          id: 'f1_v1',
          text: 'model.ifc',
          nodeType: 'version',
          version: versions[0],
        })
      );
      expect(items[0].items![1]).toEqual(
        expect.objectContaining({
          id: 'f1_v2',
          text: 'model.ifc',
          nodeType: 'version',
          version: versions[1],
        })
      );
    });

    it('should return empty array when active folder has no files', async () => {
      createComponent();

      fixture.componentRef.setInput('filesOrFolders', []);
      fixture.detectChanges(); 

      const items = await firstValueFrom(component.treeItems$);
      expect(items).toEqual([]);
    });

    it('should fallback to of(file) when versionsLoaded$ is undefined and versioning is enabled', async () => {
      isVersioningEnabled = true;
      createComponent();

      const file = buildFile({
        id: 'f1',
        parentId: '',
        versions: [{ id: 'f1', versionId: 'v1', name: 'model.ifc', revision: 1 }],
        versionsLoaded$: undefined,
      });
      
      fixture.componentRef.setInput('filesOrFolders', [file]);
      fixture.detectChanges(); 

      const items = await firstValueFrom(component.treeItems$);
      expect(items[0].nodeType).toBe('file-parent');
    });
  });

  describe('onFileSelected', () => {
    it('should emit fileVersionSelected with file and version id when a version is passed', () => {
      createComponent();
      jest.spyOn(component.fileVersionSelected, 'emit');

      const file = buildFile();
      const versionNode: FileTreeNode = {
        id: `${file.id}_v2`,
        text: file.name,
        nodeType: 'version',
        parentFileId: file.id,
        version: { id: file.id, versionId: 'v2', name: file.name, revision: 2 },
      };

      // Set input so the component can find the file internally
      fixture.componentRef.setInput('filesOrFolders', [file]);
      fixture.detectChanges();

      component.onFileSelected(versionNode);

      expect(component.fileVersionSelected.emit).toHaveBeenCalledWith({
        file,
        versionId: 'v2',
      });
    });

    it('should emit fileVersionSelected with file and file versionId when no version is passed', () => {
      createComponent();
      jest.spyOn(component.fileVersionSelected, 'emit');

      const file = buildFile({ versionId: 'v-latest' });
      const fileNode: FileTreeNode = {
        id: file.id,
        text: file.name,
        nodeType: 'file-leaf',
      };

      fixture.componentRef.setInput('filesOrFolders', [file]);
      fixture.detectChanges();

      component.onFileSelected(fileNode);

      expect(component.fileVersionSelected.emit).toHaveBeenCalledWith({
        file,
        versionId: 'v-latest',
      });
    });
  });

  describe('selectedFileIds', () => {
    it('should be an empty array', () => {
      createComponent();
      expect(component.selectedFileIds).toEqual([]);
    });
  });
});