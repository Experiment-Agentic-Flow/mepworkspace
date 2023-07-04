import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ConnectFileOrFolderItem,
  Drawing,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDropDownBoxComponent, DxTextBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewService } from '../../services/folders-tree-view.service';
import { FoldersTreeViewComponent } from '../folders-tree-view/folders-tree-view.component';

import { ConnectDrawingsDropdownFoldersComponent } from './connect-drawings-folders-dropdown.component';

describe('ConnectDrawingsDropdownComponent', () => {
  let component: ConnectDrawingsDropdownFoldersComponent;
  let fixture: ComponentFixture<ConnectDrawingsDropdownFoldersComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;
  let foldersTreeViewService: FoldersTreeViewService;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);
    stateService = MockService(StateService, {
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(stateService);

    spyOn(console, 'log');

    foldersTreeViewService = MockService(FoldersTreeViewService);

    drawingsFacade.connectFolderDropdownSelectedValue$ = of(<ConnectFileOrFolderItem>{ id: 'folder-id-1' });

    await TestBed.configureTestingModule({
      declarations: [
        ConnectDrawingsDropdownFoldersComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(DxDropDownBoxComponent),
        MockComponent(DxTextBoxComponent),
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: StateService, useValue: stateService },
        { provide: FoldersTreeViewService, useValue: foldersTreeViewService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ConnectDrawingsDropdownFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should get correct value for activeDrawingsConnectFolder ', () => {
    drawingsFacade.connectFolderDropdownSelectedValue$ = of(<ConnectFileOrFolderItem>{ id: 'folder-id-1' });

    createComponent();

    expect(component.activeDrawingsConnectFolder.id).toEqual('folder-id-1');
  });

  describe('ngOnInit', () => {
    it('should start fetching files and folders from server', () => {
      createComponent();

      expect(stateService.getFilesAndFolders).toHaveBeenCalled();
    });

    it('drawingsFilesOrFolders should return empty array when there are no drawings', (done) => {
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        { id: 'folder-id-1', type: FOLDER_TYPE },
        { id: 'file-id-1', type: FILE_TYPE, parentId: 'folder-id-1' },
      ]);
      drawingsFacade.allDrawings$ = of([]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
        expect(filesOrFolders).toEqual([]);
        done();
      });
    });

    it('drawingsFilesOrFolders should return empty array when there are no files and folders', (done) => {
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[]);
      drawingsFacade.allDrawings$ = of(<Drawing[]>[{ id: 'drawing-id-1', connectFileId: 'file-id-1' }]);
      spyOn(foldersTreeViewService, 'filterFoldersWithoutDrawings').and.returnValue([]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
        expect(filesOrFolders).toEqual([]);
        done();
      });
    });

    it('drawingsFilesOrFolders should return valid array', (done) => {
      foldersTreeViewService.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
        { id: 'folder-id-1', type: FOLDER_TYPE },
        { id: 'file-id-1', type: FILE_TYPE, parentId: 'folder-id-1' },
        { id: 'folder-id-2', type: FOLDER_TYPE },
        { id: 'file-id-2', type: FILE_TYPE, parentId: 'folder-id-2' },
      ]);
      drawingsFacade.allDrawings$ = of(<Drawing[]>[{ id: 'drawing-id-1', connectFileId: 'file-id-1' }]);
      spyOn(foldersTreeViewService, 'filterFoldersWithoutDrawings').and.returnValue(<ConnectFileOrFolderItem[]>[
        { id: 'folder-id-1', type: FOLDER_TYPE },
        { id: 'file-id-1', type: FILE_TYPE, parentId: 'folder-id-1' },
      ]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
        expect(filesOrFolders).toEqual(<ConnectFileOrFolderItem[]>[
          { id: 'folder-id-1', type: FOLDER_TYPE },
          { id: 'file-id-1', type: FILE_TYPE, parentId: 'folder-id-1' },
        ]);
        done();
      });
    });

    describe('onFolderSelectionChanged', () => {
      it('should close dropdown', () => {
        createComponent();
        component.dropDownBox = {
          instance: {
            close: jasmine.createSpy('close'),
          },
        } as any;

        component.onFolderSelectionChanged(undefined);

        expect(component.dropDownBox.instance.close).toHaveBeenCalled();
      });
      [undefined, <ConnectFileOrFolderItem>{ selected: false }].forEach((selectedDropdownValue) => {
        it('should reset connect dropdown value and selected drawing files', () => {
          createComponent();
          component.dropDownBox = {
            instance: {
              close: jasmine.createSpy('close'),
            },
          } as any;

          component.onFolderSelectionChanged(selectedDropdownValue);

          expect(drawingsFacade.setConnectFolderDropdownSelectedValue).toHaveBeenCalledOnceWith(null);
          expect(drawingsFacade.setConnectSelectedDrawingFiles).toHaveBeenCalledOnceWith(null);
        });
      });

      it('should setconnect dropdown value and selected drawing files', () => {
        createComponent();
        component.dropDownBox = {
          instance: {
            close: jasmine.createSpy('close'),
          },
        } as any;

        component.drawingsFilesOrFolders$ = of(<ConnectFileOrFolderItem[]>[
          { id: 'folder-id-1', type: FOLDER_TYPE },
          { id: 'file-id-1', type: FILE_TYPE, parentId: 'folder-id-1' },
          { id: 'folder-id-2', type: FOLDER_TYPE },
          { id: 'file-id-2', type: FILE_TYPE, parentId: 'folder-id-2' },
        ]);

        component.onFolderSelectionChanged(<ConnectFileOrFolderItem>{
          id: 'folder-id-1',
          type: FOLDER_TYPE,
          selected: true,
        });

        expect(drawingsFacade.setConnectFolderDropdownSelectedValue).toHaveBeenCalledOnceWith(<ConnectFileOrFolderItem>{
          id: 'folder-id-1',
          type: FOLDER_TYPE,
          selected: true,
        });
        expect(drawingsFacade.setConnectSelectedDrawingFiles).toHaveBeenCalledOnceWith(<ConnectFileOrFolderItem[]>[
          {
            id: 'file-id-1',
            type: FILE_TYPE,
            parentId: 'folder-id-1',
          },
        ]);
      });
    });
  });
});
