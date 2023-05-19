import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { StateService } from '../../application-services/state.service';
import { DrawingFileOrFolder, FILE_TYPE, FOLDER_TYPE } from '../../models/drawing-file-or-folder';
import { AddDrawingsComponent } from './add-drawings.component';
import { TreeViewFoldersComponent } from './tree-view-folders.component';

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
    (drawingsService.downloadTrimbleConnectFile as jasmine.Spy).and.returnValue(Promise.resolve({} as Blob));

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
      declarations: [AddDrawingsComponent, MockComponent(TreeViewFoldersComponent)],
      imports: [TranslocoTestingModule, DxPopupModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should take the estimate name', () => {
    stateService.selectedEstimate$ = of({ name: 'AddDrawingEstimate' } as Estimate);

    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;

    expect(component.selectedEstimateName).toEqual('AddDrawingEstimate');
  });

  describe('cancelAddDrawingsModal', () => {
    it('should close the Add Drawings modal', () => {
      component.cancelAddDrawingsModal();

      expect(component.activeTabId).toEqual('addFromFileId');
      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onTabChange', () => {
    it('should change the tab', () => {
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

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as DrawingFileOrFolder);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledTimes(3);
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledOnceWith(
        [
          { blob: {} as Blob, fileName: 'file_name_1.pdf' },
          { blob: {} as Blob, fileName: 'file_name_2.pdf' },
          { blob: {} as Blob, fileName: 'file_name_3.pdf' },
        ],
        'selected_estimate_Id'
      );
      expect(console.log).not.toHaveBeenCalled();
    }));

    it('should not upload files to S3 if fails download of files from Trimble Connect', fakeAsync(() => {
      (drawingsService.downloadTrimbleConnectFile as jasmine.Spy).and.returnValue(Promise.reject('error'));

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

      component.onFolderSelectionChanged({ id: 'sub_folder_Id', selected: true } as DrawingFileOrFolder);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledTimes(3);
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(drawingsService.downloadTrimbleConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).not.toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledOnceWith('error');
    }));
  });
});
