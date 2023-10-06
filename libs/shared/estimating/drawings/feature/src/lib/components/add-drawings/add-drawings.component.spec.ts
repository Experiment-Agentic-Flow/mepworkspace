import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewComponent } from '../folders-tree-view/folders-tree-view.component';
import { AddDrawingsComponent } from './add-drawings.component';

describe('AddDrawingsComponent', () => {
  let component: AddDrawingsComponent;
  let fixture: ComponentFixture<AddDrawingsComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;
  let drawingsService: DrawingsService;

  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    drawingsService = MockService(DrawingsService, {});
    spyOnAllFunctions(drawingsService);
    (drawingsService.downloadConnectFile as jasmine.Spy).and.returnValue(Promise.resolve({} as Blob));

    stateService = MockService(StateService, {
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

    spyOn(console, 'log');

    await TestBed.configureTestingModule({
      declarations: [
        AddDrawingsComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MepInfographicCompactComponent),
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('selectedEstimateName should be set', () => {
    stateService.selectedEstimate$ = of({ name: 'AddDrawingEstimate' } as Estimate);
    createComponent();
    expect(component.selectedEstimateName).toEqual('AddDrawingEstimate');
  });

  it('selectedProjectName should toggle the not invited to the project dialog when user cannot retrieve the project', () => {
    stateService.selectedProject$ = of(undefined);
    createComponent();
    expect(component.isNotInvitedToProjectDialogVisible).toBeTrue();
    expect(component.rootFolderId).toBeUndefined();
  });

  it('documentManagerRouteLink should be set', () => {
    stateService.documentManagerRouteLink = '/document-manager';
    createComponent();
    expect(component.documentManagerRouteLink).toEqual('/document-manager');
  });

  describe('drawingsFilesOrFolders$', () => {
    it('should not include folders which do not contain files', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.jpg', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.tiff', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_4_Id', nm: 'File_4.tif', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_5_Id', nm: 'File_5.png', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_6_Id', nm: 'File_6.jpg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
        { id: 'File_7_Id', nm: 'File_7.svg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.tiff',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_4_Id',
            name: 'File_4.tif',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_5_Id',
            name: 'File_5.png',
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
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_11_Id', nm: 'File_11.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_11_Id',
            name: 'File_11.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      // selecting file to later assert selected value
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.pdf',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
        icon: './assets/shared/images/folder-closed.svg',
      } as ConnectFileOrFolderItem);

      component.activeFiles$.pipe(take(1)).subscribe((activeFiles) => {
        expect(activeFiles).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: true,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.pdf',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();
      component.activateFolder('Folder_1_Id');
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.pdf',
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
        name: 'File_1.pdf',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.pdf',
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
        name: 'File_1.pdf',
        parentId: 'Folder_1_Id',
        type: FILE_TYPE,
        selected: false,
      } as ConnectFileOrFolderItem);
      component.onFileSelectionChanged({
        id: 'File_2_Id',
        name: 'File_2.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FILE_TYPE },
        { id: 'Folder_3_Id', nm: 'Folder_3', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_4_Id', nm: 'File_4.pdf', pid: 'Folder_3_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      // selecting one file before to verify that this will not appear twice in selectedFileIds$
      component.onFileSelectionChanged({
        id: 'File_1_Id',
        name: 'File_1.pdf',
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FILE_TYPE },
        { id: 'Folder_3_Id', nm: 'Folder_3', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_4_Id', nm: 'File_4.pdf', pid: 'Folder_3_Id', tp: FILE_TYPE },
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FILE_TYPE },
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
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_2_Id', tp: FILE_TYPE },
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

  describe('cancelAddDrawingsModal', () => {
    it('should close the Add Drawings modal', () => {
      createComponent();
      component.cancelAddDrawingsModal();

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

  describe('addDrawings()', () => {
    it('should download file from Trimble Connect and upload it to S3', fakeAsync(() => {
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
          nm: 'file_name_1.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];

      stateService.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as ConnectFileOrFolderItem);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(drawingsService.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledOnceWith(
        [
          { blob: {} as Blob, fileName: 'file_name_1.pdf', connectFileId: 'file_Id_1' },
          { blob: {} as Blob, fileName: 'file_name_2.pdf', connectFileId: 'file_Id_2' },
          { blob: {} as Blob, fileName: 'file_name_3.pdf', connectFileId: 'file_Id_3' },
        ],
        'selected_estimate_Id'
      );
      expect(console.log).not.toHaveBeenCalled();
    }));

    it('should not upload files to S3 if fails download of files from Trimble Connect', fakeAsync(() => {
      (drawingsService.downloadConnectFile as jasmine.Spy).and.returnValue(Promise.reject('error'));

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
          nm: 'file_name_1.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];

      stateService.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as ConnectFileOrFolderItem);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(drawingsService.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(drawingsService.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).not.toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledOnceWith('error');
    }));
  });

  describe('file upload to Connect', () => {
    it('should upload file to Connect and Conversion service', fakeAsync(() => {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (drawingsFacade.uploadFileToConnect as jasmine.Spy).and.returnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );

      createComponent();

      expect(component.uploadMoreEnabled).toBeFalse();

      component.uploadDrawings(mockFile);

      expect(component.isDropZoneActive).toBeFalse();
      expect(component.uploadInProgress).toBeTrue();
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: true, uploadSuccessIcon: true }]);

      flush();

      expect(drawingsFacade.uploadFileToConnect).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: 'connectFileId' }],
        'selected_estimate_Id'
      );
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: true }]);
      expect(component.uploadMoreEnabled).toBeTrue();
    }));

    it('should display failed upload icon when upload to Trimble Connect failed', async function () {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (drawingsFacade.uploadFileToConnect as jasmine.Spy).and.returnValue(Promise.reject('upload to Connect failed'));
      spyOn(console, 'error');

      createComponent();
      await component.uploadDrawings(mockFile);

      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: false }]);
      expect(console.error).toHaveBeenCalledWith('upload to Connect failed');
    });

    it('should reset upload options on AddMoreDrawings()', () => {
      createComponent();

      component.addMoreDrawings();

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

  describe('toggleNotInvitedToProjectDialog', () => {
    [true, false].forEach((value) =>
      it(`toggleNotInvitedToProjectDialog should set isNotInvitedToProjectDialogVisible to ${value}`, () => {
        createComponent();
        component.isNotInvitedToProjectDialogVisible = undefined;

        component.toggleNotInvitedToProjectDialog(value);
        fixture.detectChanges();

        expect(component.isNotInvitedToProjectDialogVisible).toBe(value);
      })
    );
  });
});
