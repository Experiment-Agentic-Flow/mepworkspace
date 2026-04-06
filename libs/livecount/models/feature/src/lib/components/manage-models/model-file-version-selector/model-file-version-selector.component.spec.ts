import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { ConnectFileVersion } from '@hcworkspace/shared/platform/projects/model';
import { FileWithVersions } from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule } from 'ng-mocks';
import { firstValueFrom, lastValueFrom, of, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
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

  describe('ngOnChanges', () => {
    it('should push filesOrFolders into filesOrFolders$ when input changes', (done) => {
      createComponent();

      const files = [buildFile(), buildFolder()];
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], files, false),
      });

      component.filesOrFolders$.pipe(take(1)).subscribe((result) => {
        expect(result).toEqual(files);
        done();
      });
    });

    it('should push empty array when currentValue is null', (done) => {
      createComponent();

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], null, false),
      });

      component.filesOrFolders$.pipe(take(1)).subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });
    });

    it('should not update filesOrFolders$ when a different input changes', (done) => {
      createComponent();

      const initialFiles = [buildFile()];
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], initialFiles, true),
      });

      // Now trigger a change for a different input
      component.ngOnChanges({
        rootFolderId: new SimpleChange('', 'new-root', false),
      });

      component.filesOrFolders$.pipe(take(1)).subscribe((result) => {
        expect(result).toEqual(initialFiles);
        done();
      });
    });
  });

  describe('activateFolder', () => {
    it('should update activeFolderId$', (done) => {
      createComponent();

      component.activateFolder('folder-123');

      component.activeFolderId$.pipe(take(1)).subscribe((folderId) => {
        expect(folderId).toBe('folder-123');
        done();
      });
    });
  });

  describe('projectIsEmpty$', () => {
    it('should return true when there are no files', async () => {
      createComponent();

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [buildFolder()], false),
      });

      const isEmpty = await firstValueFrom(component.projectIsEmpty$);
      expect(isEmpty).toBe(true);
    });

    it('should return false when there are files', async () => {
      createComponent();

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [buildFile(), buildFolder()], false),
      });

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

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file1, file2, folder], false),
      });
      component.activateFolder('folder-A');

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([file1]);
    });

    it('should return empty array when no files match active folder', async () => {
      createComponent();

      const file1 = buildFile({ id: 'f1', parentId: 'folder-A' });
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file1], false),
      });
      component.activateFolder('folder-B');

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([]);
    });

    it('should exclude folders from active files', async () => {
      createComponent();

      const file1 = buildFile({ id: 'f1', parentId: 'root' });
      const folder = buildFolder({ id: 'sub-folder', parentId: 'root' });

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file1, folder], false),
      });
      component.activateFolder('root');

      const activeFiles = await firstValueFrom(component.activeFiles$);
      expect(activeFiles).toEqual([file1]);
    });
  });

  describe('treeItems$', () => {
    it('should build file-leaf nodes when versioning is disabled', async () => {
      isVersioningEnabled = false;
      createComponent();

      const file = buildFile({ id: 'f1', name: 'model.ifc', parentId: '' });
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file], false),
      });

      const items = await firstValueFrom(component.treeItems$);
      expect(items).toEqual([
        expect.objectContaining({
          id: 'f1',
          text: 'model.ifc',
          nodeType: 'file-leaf',
          file,
          items: undefined,
        }),
      ]);
    });

    it('should build file-leaf nodes when versioning is enabled but file has no versions', async () => {
      isVersioningEnabled = true;
      createComponent();

      const file = buildFile({ id: 'f1', name: 'model.ifc', parentId: '', versions: undefined });
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file], false),
      });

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
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [versionedFile], false),
      });

      // Take the final emission (after forkJoin resolves)
      const items = await lastValueFrom(component.treeItems$.pipe(take(2)));
      expect(items[0].nodeType).toBe('file-parent');
      expect(items[0].items).toHaveLength(2);
      expect(items[0].items[0]).toEqual(
        expect.objectContaining({
          id: 'f1_v1',
          text: 'model.ifc',
          nodeType: 'version',
          parentFile: expect.objectContaining({ id: 'f1' }),
          version: versions[0],
        })
      );
      expect(items[0].items[1]).toEqual(
        expect.objectContaining({
          id: 'f1_v2',
          text: 'model.ifc',
          nodeType: 'version',
          parentFile: expect.objectContaining({ id: 'f1' }),
          version: versions[1],
        })
      );
    });

    it('should return empty array when active folder has no files', async () => {
      createComponent();

      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [], false),
      });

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
      component.ngOnChanges({
        filesOrFolders: new SimpleChange([], [file], false),
      });

      const items = await firstValueFrom(component.treeItems$.pipe(take(2)));
      expect(items[0].nodeType).toBe('file-parent');
    });
  });

  describe('onVersionSelected', () => {
    it('should emit fileVersionSelected with file and version id', () => {
      createComponent();
      jest.spyOn(component.fileVersionSelected, 'emit');

      const file = buildFile();
      const version: ConnectFileVersion = { id: 'f1', versionId: 'v2', name: 'model.ifc', revision: 2 };

      component.onVersionSelected(file, version);

      expect(component.fileVersionSelected.emit).toHaveBeenCalledWith({
        file,
        versionId: 'v2',
      });
    });
  });

  describe('onModelSelected', () => {
    it('should emit fileVersionSelected with file and file versionId', () => {
      createComponent();
      jest.spyOn(component.fileVersionSelected, 'emit');

      const file = buildFile({ versionId: 'v-latest' });

      component.onModelSelected(file);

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
