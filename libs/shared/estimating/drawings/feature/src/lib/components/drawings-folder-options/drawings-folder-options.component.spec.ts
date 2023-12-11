import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ConnectFileOrFolderItem,
  DrawingsSelectionOptions,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDropDownBoxComponent, DxTextBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewComponent } from '@hcworkspace/shared/platform/project-files/feature';

import { DrawingFolderOptionsComponent } from './drawings-folder-options.component';

describe('DrawingFolderOptionsComponent', () => {
  let component: DrawingFolderOptionsComponent;
  let fixture: ComponentFixture<DrawingFolderOptionsComponent>;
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

    drawingsFacade.currentDrawingsSelection$ = of({
      type: DrawingsSelectionOptions.folder,
      id: 'folder-id-1',
      name: 'folder1',
    });

    await TestBed.configureTestingModule({
      declarations: [
        DrawingFolderOptionsComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(DxDropDownBoxComponent),
        MockComponent(DxTextBoxComponent),
      ],
      imports: [DevextremeTestDoublesModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingFolderOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onUnmanagedDrawingSelection', () => {
    it('should close dropdown', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onUnmanagedDrawingSelection();

      expect(component.closeDropdown.emit).toHaveBeenCalled();
    });

    it('should set current drawings selection to unmanaged', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onUnmanagedDrawingSelection();

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({
        type: DrawingsSelectionOptions.unmanaged,
      });
    });
  });

  describe('onFolderSelectionChanged', () => {
    it('should close dropdown', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onFolderSelectionChanged(<ConnectFileOrFolderItem>{
        id: 'folder-id-1',
        type: FOLDER_TYPE,
        selected: true,
      });

      expect(component.closeDropdown.emit).toHaveBeenCalled();
    });

    [undefined, <ConnectFileOrFolderItem>{ selected: false }].forEach((selectedDropdownValue) => {
      it('should set current drawings selection as all drawings when user deselects folder', () => {
        createComponent();
        spyOn(component.closeDropdown, 'emit');

        component.onFolderSelectionChanged(selectedDropdownValue);

        expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({
          type: DrawingsSelectionOptions.all,
        });
      });
    });

    it('should set current drawings selection as selected folder from tree view', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onFolderSelectionChanged(<ConnectFileOrFolderItem>{
        id: 'folder-id-1',
        name: 'folder1',
        type: FOLDER_TYPE,
        selected: true,
      });

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({
        type: DrawingsSelectionOptions.folder,
        id: 'folder-id-1',
        name: 'folder1',
      });
    });
  });

  describe('onSelectAll', () => {
    it('should close dropdown', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onSelectAll();

      expect(component.closeDropdown.emit).toHaveBeenCalled();
    });

    it('should set current drawings selection to all', () => {
      createComponent();
      spyOn(component.closeDropdown, 'emit');

      component.onSelectAll();

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledOnceWith({
        type: DrawingsSelectionOptions.all,
      });
    });
  });
});
