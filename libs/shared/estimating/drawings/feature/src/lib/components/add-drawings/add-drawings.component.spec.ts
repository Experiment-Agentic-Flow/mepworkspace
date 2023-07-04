import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewService } from '../../services/folders-tree-view.service';
import { FoldersTreeViewComponent } from '../folders-tree-view/folders-tree-view.component';
import { AddDrawingsComponent } from './add-drawings.component';

describe('AddDrawingsComponent', () => {
  let component: AddDrawingsComponent;
  let fixture: ComponentFixture<AddDrawingsComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;
  let drawingsService: DrawingsService;
  let foldersTreeViewService: FoldersTreeViewService;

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

    foldersTreeViewService = MockService(FoldersTreeViewService);
    spyOnAllFunctions(foldersTreeViewService);

    await TestBed.configureTestingModule({
      declarations: [
        AddDrawingsComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: StateService, useValue: stateService },
        { provide: FoldersTreeViewService, useValue: foldersTreeViewService },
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

  it('should take the estimate name', () => {
    stateService.selectedEstimate$ = of({ name: 'AddDrawingEstimate' } as Estimate);

    createComponent();

    expect(component.selectedEstimateName).toEqual('AddDrawingEstimate');
  });

  describe('activeFiles$', () => {
    it('should show only the files from the active folder', (done) => {
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_2_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);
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
        expanded: false,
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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_2_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);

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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_2_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);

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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_2_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_3_Id',
          name: 'Folder_3',
          parentId: undefined,
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_4_Id',
          name: 'File_4.pdf',
          parentId: 'Folder_3_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);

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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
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
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_2_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_3_Id',
          name: 'Folder_3',
          parentId: undefined,
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'File_4_Id',
          name: 'File_4.pdf',
          parentId: 'Folder_3_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);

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

      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);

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

      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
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
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);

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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        {
          id: 'folder_root_Id',
          name: 'folder_root_name',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'folder_Id',
          name: 'folder_name',
          parentId: 'folder_root_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'sub_folder_Id',
          name: 'sub_folder_name',
          parentId: 'folder_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_1',
          name: 'file_name_1.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_2',
          name: 'file_name_2.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_3',
          name: 'file_name_3.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);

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
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        {
          id: 'folder_root_Id',
          name: 'folder_root_name',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'folder_Id',
          name: 'folder_name',
          parentId: 'folder_root_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'sub_folder_Id',
          name: 'sub_folder_name',
          parentId: 'folder_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_1',
          name: 'file_name_1.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_2',
          name: 'file_name_2.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_3',
          name: 'file_name_3.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);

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

      (drawingsService.uploadFileToConnect as jasmine.Spy).and.returnValue(Promise.resolve());

      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        {
          id: 'folder_root_Id',
          name: 'folder_root_name',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'folder_Id',
          name: 'folder_name',
          parentId: 'folder_root_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'sub_folder_Id',
          name: 'sub_folder_name',
          parentId: 'folder_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_1',
          name: 'file_name_1.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_2',
          name: 'file_name_2.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file_Id_3',
          name: 'file_name_3.pdf',
          parentId: 'sub_folder_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);

      createComponent();

      expect(component.uploadMoreEnabled).toBeFalse();

      component.uploadDrawings(mockFile);

      expect(component.isDropZoneActive).toBeFalse();
      expect(component.uploadInProgress).toBeTrue();
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: true }]);

      flush();

      expect(drawingsService.uploadFileToConnect).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: null }],
        'selected_estimate_Id'
      );
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false }]);
      expect(component.uploadMoreEnabled).toBeTrue();
    }));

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
});
