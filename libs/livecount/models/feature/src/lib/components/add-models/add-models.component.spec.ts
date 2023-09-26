import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { FileManagementContainerComponent } from 'libs/shared/platform/project-files/feature/src/lib/containers/file-management-container/file-management-container.component';
import { EMPTY, of } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { FOLDER_TYPE, FILE_TYPE, ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';

describe('AddModelsComponent', () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: ModelsFacade;
  let modelsService: ModelsService;
  let stateService: StateService;
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade);
    spyOnAllFunctions(modelsFacade);

    modelsService = MockService(ModelsService, {});
    spyOnAllFunctions(modelsService);
    (modelsService.downloadConnectFile as jasmine.Spy).and.returnValue(Promise.resolve({} as Blob));

    stateService = MockService(StateService, {
      customerId$: of('customerId'),
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
      selectedProject$: of({
        id: 'selected_project_Id',
        name: 'selected_project_name',
        rootId: project_root_Id,
      } as ProjectResponse),
      filesAndFolders$: EMPTY,
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      declarations: [
        AddModelsComponent,
        MockComponent(FileManagementContainerComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MepInfographicCompactComponent),
      ],
      imports: [TranslocoTestingModule, DxPopupModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: ModelsService, useValue: modelsService },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('selectedEstimateName should be set', () => {
    stateService.selectedEstimate$ = of({ name: 'AddModelEstimate' } as Estimate);
    createComponent();
    expect(component.selectedEstimateName).toEqual('AddModelEstimate');
  });

  it('documentManagerRouteLink should be set', () => {
    stateService.documentManagerRouteLink = '/document-manager';
    createComponent();
    expect(component.documentManagerRouteLink).toEqual('/document-manager');
  });

  describe('modelsFilesOrFolders$', () => {
    it('should not include folders which do not contain files', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should not include files with unsupported extension', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.jpg', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.tiff', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_4_Id', nm: 'File_4.tif', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_5_Id', nm: 'File_5.png', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_6_Id', nm: 'File_6.jpg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
        { id: 'File_7_Id', nm: 'File_7.svg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should have folders and files sorted ascending by name', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_11_Id', nm: 'File_11.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_11_Id',
            name: 'File_11.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });
  });

  describe('projectIsEmpty$', () => {
    it('should emit true if there are no files or folders', (done) => {
      stateService.filesAndFolders$ = of([]);

      createComponent();

      component.projectIsEmpty$.pipe(take(1)).subscribe((isEmpty) => {
        expect(isEmpty).toBeTrue();
        done();
      });
    });

    it('should emit true if there are no files or folders with supported extension', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.mp3', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ]);

      createComponent();

      component.projectIsEmpty$.pipe(take(1)).subscribe((isEmpty) => {
        expect(isEmpty).toBeTrue();
        done();
      });
    });

    it('should emit false if there are files with supported extension', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ]);

      createComponent();

      component.projectIsEmpty$.pipe(take(1)).subscribe((isEmpty) => {
        expect(isEmpty).toBeFalse();
        done();
      });
    });
  });

  describe('activeFiles$', () => {
    it('should show only the files from the active folder', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      // selecting file to later assert selected value
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
        icon: './assets/shared/images/folder-closed.svg',
      } as ConnectFileOrFolderItem);

      component.activeFiles$.pipe(take(1)).subscribe((activeFiles) => {
        expect(activeFiles).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: true,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
        ]);
        done();
      });
    });
  });

  describe('allActiveFilesSelected$', () => {
    it('should emit true if all the files from the active folder are selected', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.allActiveFilesSelected$.pipe(take(1)).subscribe((allActiveFilesSelected) => {
        expect(allActiveFilesSelected).toEqual(true);
        done();
      });
    });

    it('should emit false if only some of the files from the active folder are selected', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);

      component.allActiveFilesSelected$.pipe(take(1)).subscribe((allActiveFilesSelected) => {
        expect(allActiveFilesSelected).toEqual(false);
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

  describe('onFileSelectionChanged', () => {
    it(`should select if not already selected`, (done) => {
      createComponent();
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.skp',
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
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.skp',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: true,
      } as ConnectFileOrFolderItem);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
        done();
      });
    });
  });

  describe('onFolderSelectionChanged', () => {
    it(`should select all the files from the folder and from the subfolders if folder was not selected before`, (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FILE_TYPE },
        { id: 'Folder_3_Id', nm: 'Folder_3', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_4_Id', nm: 'File_4.skp', pid: 'Folder_3_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      // selecting one file before to verify that this will not appear twice in selectedFileIds$
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.skp',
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
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });
      component.onFolderSelectionChanged({
        id: 'Folder_1_Id',
        name: 'Folder_1',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: true,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id', 'File_4_Id', 'File_2_Id', 'File_3_Id']);
        done();
      });
    });

    it(`should deselect all the files from the folder and from the subfolders if folder was selected before`, (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.ifc', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.ifc', pid: 'Folder_2_Id', tp: FILE_TYPE },
        { id: 'Folder_3_Id', nm: 'Folder_3', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_4_Id', nm: 'File_4.rvt', pid: 'Folder_3_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();
      component.onFolderSelectionChanged({
        id: 'Folder_3_Id',
        name: 'Folder_3',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: true,
        icon: './assets/shared/images/folder-closed.svg',
        expanded: false,
      });
      component.onFolderSelectionChanged({
        id: 'Folder_1_Id',
        name: 'Folder_1',
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: false,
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
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.toggleActiveFilesSelection();

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id', 'File_2_Id']);
        done();
      });
    });

    it('should deselect all the files from the active folder if all files are selected', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_2_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.toggleActiveFilesSelection();
      component.toggleActiveFilesSelection();

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual([]);
        done();
      });
    });
  });

  describe('cancelAddModelsModal', () => {
    it('should close the Add Models modal', () => {
      createComponent();
      component.cancelAddModelsModal();

      expect(component.activeTabId).toEqual(component.addFromFileTabId);
      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onTabChange', () => {
    it('should change the tab', () => {
      createComponent();

      component.activeTabId = 'tab1';
      const event = { detail: 'tab2' };

      component.onTabChange(event);

      expect(component.activeTabId).toEqual('tab2');
    });
  });

  describe('addModels()', () => {
    it('should download file from Trimble Connect and add models', fakeAsync(() => {
      const filesAndFolders: FSObject[] = [
        {
          id: 'folder_root_Id',
          nm: 'folder_root_name',
          pid: project_root_Id,
          tp: FOLDER_TYPE,
        },
        {
          id: 'folder_Id',
          nm: 'folder_name',
          pid: 'folder_root_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'sub_folder_Id',
          nm: 'sub_folder_name',
          pid: 'folder_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'file_Id_1',
          nm: 'file_name_1.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];

      stateService.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as ConnectFileOrFolderItem);
      component.addModels();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(modelsService.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(modelsFacade.addModel).toHaveBeenCalled();
    }));

    it('should not upload files to S3 if fails download of files from Trimble Connect', fakeAsync(() => {
      (modelsService.downloadConnectFile as jasmine.Spy).and.returnValue(Promise.reject('error'));

      const filesAndFolders: FSObject[] = [
        {
          id: 'folder_root_Id',
          nm: 'folder_root_name',
          pid: project_root_Id,
          tp: FOLDER_TYPE,
        },
        {
          id: 'folder_Id',
          nm: 'folder_name',
          pid: 'folder_root_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'sub_folder_Id',
          nm: 'sub_folder_name',
          pid: 'folder_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'file_Id_1',
          nm: 'file_name_1.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.skp',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];

      stateService.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as ConnectFileOrFolderItem);
      component.addModels();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(modelsService.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(modelsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(modelsFacade.addModel).not.toHaveBeenCalled();
    }));
  });

  describe('file upload to connect', () => {
    it('should reset upload options on addMoreModels()', () => {
      createComponent();

      component.addMoreModels();

      expect(component.uploadInProgress).toBeFalse();
      expect(component.uploadMoreEnabled).toBeFalse();
      expect(component.filesToUpload).toEqual([]);
    });

    [true, false].forEach((dropZoneValue) => {
      it(`should set the status of the dropzone to ${dropZoneValue}`, () => {
        createComponent();

        if (dropZoneValue) {
          component.onDropZoneEnter({ dropZoneElement: { id: 'dropzone-external' } });
        } else {
          component.onDropZoneLeave({ dropZoneElement: { id: 'dropzone-external' } });
        }

        expect(component.isDropZoneActive).toEqual(dropZoneValue);
      });
    });
  });
});
