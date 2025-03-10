import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectFilesSelectorComponent } from './project-files-selector.component';
import { MockComponent, MockService } from 'ng-mocks';
import { FoldersTreeViewComponent } from '../../components/folders-tree-view/folders-tree-view.component';
import { FileListComponent } from '../../components/file-list/file-list.component';
import { take } from 'rxjs/operators';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { FOLDER_TYPE, FILE_TYPE, ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { of } from 'rxjs';
import { FileProcessingStatus } from '@hcworkspace/shared/platform/projects/model';

describe('ProjectFilesSelectorComponent', () => {
  let component: ProjectFilesSelectorComponent;
  let fixture: ComponentFixture<ProjectFilesSelectorComponent>;
  const projectsApiMock: { [K in keyof Partial<ProjectsApi>]: jest.SpyInstance } = {
    getFileProcessingStatus: jest.fn()
  };


  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ProjectFilesSelectorComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(FileListComponent),
      ],
      providers: [{ provide: ProjectsApi, useValue: projectsApiMock }]
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ProjectFilesSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('projectIsEmpty$', () => {
    it('should emit true if there are no files or folders', (done) => {
      createComponent();
      component.filesOrFolders$.next([]);

      component.projectIsEmpty$.pipe(take(1)).subscribe((isEmpty) => {
        expect(isEmpty).toBeTrue();
        done();
      });
    });

    it('should emit false if there are files or folders', (done) => {
      createComponent();

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
      ]);

      component.projectIsEmpty$.pipe(take(1)).subscribe((isEmpty) => {
        expect(isEmpty).toBeFalse();
        done();
      });
    });
  });

  describe('activeFiles$', () => {
    it('should show only the files from the active folder', (done) => {
      createComponent();
      component.disableFilesNotProcessed = false;

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE, selected: true },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE, selected: true },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FOLDER_TYPE, selected: true },
      ]);

      component.activateFolder('Folder_1_Id');
      // selecting file to later assert selected value
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.activeFiles$.pipe(take(1)).subscribe((activeFiles) => {
        expect(activeFiles).toEqual(<any>[
          {
            id: 'File_1_Id',
            name: 'File_1',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: true,
          },
          {
            id: 'File_2_Id',
            name: 'File_2',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
          },
        ]);
        expect(projectsApiMock.getFileProcessingStatus).not.toHaveBeenCalled();
        done();
      });
    });

    it(`should show only the files from the active folder, and also fetch details to disable selection
      When disableFilesNotProcessed is set to true`, (done) => {
      createComponent();
      component.disableFilesNotProcessed = true;
      jest.clearAllMocks();
      projectsApiMock.getFileProcessingStatus.mockImplementation((fileId) => {
        return fileId === 'File_1_Id'
          ? of({ fileId, status: 100 } as FileProcessingStatus)
          : of({ fileId, status: 99 } as FileProcessingStatus);
      });

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE, selected: true },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE, selected: true },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FOLDER_TYPE, selected: true },
      ]);

      component.activateFolder('Folder_1_Id');
      // selecting file to later assert selected value
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.activeFiles$.pipe(take(1)).subscribe((activeFiles) => {
        expect(activeFiles).toEqual(<ConnectFileOrFolderItem[]>[
          {
            id: 'File_1_Id',
            name: 'File_1',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: true,
            disableSelection: false
          },
          {
            id: 'File_2_Id',
            name: 'File_2',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            disableSelection: true
          },
        ]);
        done();
      });
    });
  });

  describe('activateFolder', () => {
    it('should activate the folder', (done) => {
      createComponent();
      component.activateFolder('Folder_1_Id');

      component.activeFolderId$.pipe(take(1)).subscribe((activeFolderId) => {
        expect(activeFolderId).toEqual('Folder_1_Id');
        done();
      });
    });
  });

  describe('fileSelectionChanged', () => {
    it(`should select if not already selected`, (done) => {
      createComponent();
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.fileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id', 'File_2_Id']);
        done();
      });
    });

    it(`should deselect if already selected`, (done) => {
      createComponent();
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.fileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: true,
      } as ConnectFileOrFolderItem);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
        done();
      });
    });

    it(`should select the last selected file, if multi selection is disabled`, (done) => {
      createComponent();
      component.multiSelectionEnabled = false;
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
      });

      component.fileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_2_Id']);
        done();
      });
    });
  });

  describe('onFolderSelectionChanged', () => {
    it(`should select all the files from the folder and from the subfolders if folder was not selected before`, (done) => {
      createComponent();

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FILE_TYPE },
        { id: 'Folder_3_Id', name: 'Folder_3', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_4_Id', name: 'File_4', parentId: 'Folder_3_Id', type: FILE_TYPE },
      ]);

      // selecting one file before to verify that this will not appear twice in selectedFileIds$
      component.fileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.onFolderSelectionChanged({
        id: 'Folder_3_Id',
        name: 'Folder_3',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: true,
        isAdded: false,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });
      component.onFolderSelectionChanged({
        id: 'Folder_1_Id',
        name: 'Folder_1',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: true,
        isAdded: false,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id', 'File_4_Id', 'File_2_Id', 'File_3_Id']);
        done();
      });
    });

    it(`should deselect all the files from the folder and from the subfolders if folder was selected before`, (done) => {
      createComponent();

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FILE_TYPE },
        { id: 'Folder_3_Id', name: 'Folder_3', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_4_Id', name: 'File_4', parentId: 'Folder_3_Id', type: FILE_TYPE },
      ]);

      component.onFolderSelectionChanged({
        id: 'Folder_3_Id',
        name: 'Folder_3',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: true,
        isAdded: false,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });
      component.onFolderSelectionChanged({
        id: 'Folder_1_Id',
        name: 'Folder_1',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: false,
        isAdded: false,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_4_Id']);
        done();
      });
    });
  });

  describe('toggleActiveFilesSelection', () => {
    it('should select all the files from the active folder if not all files are selected', (done) => {
      createComponent();

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FILE_TYPE },
      ]);

      component.activateFolder('Folder_1_Id');
      component.toggleAllActiveFilesSelection();

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id', 'File_2_Id']);
        done();
      });
    });

    it('should deselect all the files from the active folder if all files are selected', (done) => {
      createComponent();

      component.filesOrFolders$.next(<any>[
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: project_root_Id, type: FOLDER_TYPE },
        { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
        { id: 'Folder_2_Id', name: 'Folder_2', parentId: 'Folder_1_Id', type: FOLDER_TYPE },
        { id: 'File_3_Id', name: 'File_3', parentId: 'Folder_2_Id', type: FILE_TYPE },
      ]);

      component.activateFolder('Folder_1_Id');
      component.toggleAllActiveFilesSelection();
      component.toggleAllActiveFilesSelection();

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual([]);
        done();
      });
    });
  });

  describe('ngOnChanges', () => {
    it('should emit filesOrFolders$ with the new current value', (done) => {
      createComponent();

      component.ngOnChanges({
        filesOrFolders: <any>{
          currentValue: <any>[
            { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
            { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
          ],
        },
      });

      component.filesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
        expect(filesOrFolders).toEqual(<any>[
          { id: 'File_1_Id', name: 'File_1', parentId: 'Folder_1_Id', type: FILE_TYPE },
          { id: 'File_2_Id', name: 'File_2', parentId: 'Folder_1_Id', type: FILE_TYPE },
        ]);
        done();
      });
    });
  });
});
