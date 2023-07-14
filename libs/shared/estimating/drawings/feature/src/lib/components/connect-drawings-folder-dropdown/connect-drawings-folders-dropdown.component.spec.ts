import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDropDownBoxComponent, DxTextBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewComponent } from '../folders-tree-view/folders-tree-view.component';

import { ConnectDrawingsDropdownFoldersComponent } from './connect-drawings-folders-dropdown.component';

describe('ConnectDrawingsDropdownComponent', () => {
  let component: ConnectDrawingsDropdownFoldersComponent;
  let fixture: ComponentFixture<ConnectDrawingsDropdownFoldersComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);
    stateService = MockService(StateService, {
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(stateService);

    spyOn(console, 'log');

    drawingsFacade.currentDrawingsSelection$ = of({ type: 'folder', id: 'folder-id-1', name: 'folder1' });

    await TestBed.configureTestingModule({
      declarations: [
        ConnectDrawingsDropdownFoldersComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(DxDropDownBoxComponent),
        MockComponent(DxTextBoxComponent),
      ],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ConnectDrawingsDropdownFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('ngOnInit', () => {
    it('should start fetching files and folders from server', () => {
      createComponent();

      expect(stateService.getFilesAndFolders).toHaveBeenCalled();
    });
  });

  describe('onUnmanagedDrawingSelection', () => {
    it('should close dropdown', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jasmine.createSpy('close'),
        },
      } as any;

      component.onUnmanagedDrawingSelection();

      expect(component.dropDownBox.instance.close).toHaveBeenCalled();
    });

    it('should set current drawings selection to unmanaged', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jasmine.createSpy('close'),
        },
      } as any;

      component.onUnmanagedDrawingSelection();

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({ type: 'unmanaged' });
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

      component.onFolderSelectionChanged(<ConnectFileOrFolderItem>{
        id: 'folder-id-1',
        type: FOLDER_TYPE,
        selected: true,
      });

      expect(component.dropDownBox.instance.close).toHaveBeenCalled();
    });

    [undefined, <ConnectFileOrFolderItem>{ selected: false }].forEach((selectedDropdownValue) => {
      it('should set current drawings selection as all drawings when user deselects folder', () => {
        createComponent();
        component.dropDownBox = {
          instance: {
            close: jasmine.createSpy('close'),
          },
        } as any;

        component.onFolderSelectionChanged(selectedDropdownValue);

        expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({ type: 'all' });
      });
    });

    it('should set current drawings selection as selected folder from tree view', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jasmine.createSpy('close'),
        },
      } as any;

      component.onFolderSelectionChanged(<ConnectFileOrFolderItem>{
        id: 'folder-id-1',
        name: 'folder1',
        type: FOLDER_TYPE,
        selected: true,
      });

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({
        type: 'folder',
        id: 'folder-id-1',
        name: 'folder1',
      });
    });
  });

  describe('onSelectAll', () => {
    it('should close dropdown', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jasmine.createSpy('close'),
        },
      } as any;

      component.onSelectAll();

      expect(component.dropDownBox.instance.close).toHaveBeenCalled();
    });

    it('should set current drawings selection to all', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jasmine.createSpy('close'),
        },
      } as any;

      component.onSelectAll();

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({ type: 'all' });
    });
  });
});
