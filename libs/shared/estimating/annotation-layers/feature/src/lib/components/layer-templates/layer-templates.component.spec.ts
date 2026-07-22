import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { EventInfo } from 'devextreme/events';
import dxDataGrid, { SelectionChangedInfo } from 'devextreme/ui/data_grid';
import { take } from 'rxjs/operators';
import { LayerTemplatesComponent } from './layer-templates.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('LayerTemplatesComponent', () => {
  let component: LayerTemplatesComponent;
  let fixture: ComponentFixture<LayerTemplatesComponent>;
  let layersFacade: LayersFacade;
  let dialogService: MepDialogService;
  let stateService: StateService;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    layersFacade = MockService(LayersFacade, {
      layerTemplates$: of([]),
    });
    spyOnAllFunctions(layersFacade);

    const layerTemplatesGridConfigMock = {
      getGridOptions() {
        return {
          sorting: {
            mode: '',
          },
          keyExpr: '',
          searchPanel: {},
          selection: {
            mode: 'single',
          },
          dataSource: {
            data: [{ id: 'test' }],
          },
          stateStoring: { storageKey: '' },
          toolbarOptions: {
            visible: false,
            items: [],
          },
        };
      },
    };

    dialogService = MockService(MepDialogService);
    spyOnAllFunctions(dialogService);

    stateService = MockService(StateService, {
      userId$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [LayerTemplatesComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: LayerTemplatesGridConfig, useFactory: () => layerTemplatesGridConfigMock },
        { provide: StateService, useValue: stateService },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: MepDialogService, useValue: dialogService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LayerTemplatesComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should provide a storage key for saving grid state that is unique for the user and the layer templates grid', () => {
    stateService.userId$ = of('user-id-1');

    createComponent();
    component.gridOptions.dataSource = <any>{};

    fixture.detectChanges();

    const expectedStorageKey = 'layer-templates-grid-user-state-user-id-1';

    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      layersFacade.layerTemplates$ = of([
        <LayerTemplate>{
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description:
            'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
        },
      ]);

      createComponent();

      const searchPanelItem = { location: 'after', name: 'searchPanel' };
      const args = <any>{ toolbarOptions: { items: [searchPanelItem] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(searchPanelItem).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });

  describe('onSelectionChanged', () => {
    it('should enable delete and edit button if a row is selected', (done) => {
      createComponent();

      const selectedRowsData = [
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description: 'description',
        },
      ];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      component.mepGrid.gridOptions.onSelectionChanged(args);

      const deleteButton = component.mepGrid.gridOptions.toolbarOptions.items.find(
        (x) => x.template === 'deleteAction'
      );
      const editButton = component.mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');

      deleteButton.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(false);
      });
      editButton.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(false);
        done();
      });
    });

    it('should disable delete and edit button if a row was NOT selected', (done) => {
      createComponent();

      const selectedRowsData = null;
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);

      const deleteButton = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      const editButton = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');

      deleteButton.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(true);
      });
      editButton.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(true);

        done();
      });
    });
  });

  describe('onDeleteLayerTemplate', () => {
    it('should delete the layer template', () => {
      createComponent();

      const selectedRowsData: LayerTemplate[] = [
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description: 'description',
          layers: [],
        },
      ];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      component.mepGrid.gridOptions.onSelectionChanged(args);

      (dialogService.deleteConfirmation as jest.Mock).mockReturnValue({ afterClosed$: of(true) });
      const deleteButton = component.mepGrid.gridOptions.toolbarOptions.items.find(
        (x) => x.template === 'deleteAction'
      );
      deleteButton.itemClicked(undefined);

      expect(layersFacade.deleteLayerTemplate).toHaveBeenCalledWith(selectedRowsData[0].id);
    });

    it('should NOT delete a layer template if a row was NOT selected', () => {
      createComponent();

      const selectedRowsData = [];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;

      component.mepGrid.gridOptions.onSelectionChanged(args);

      (dialogService.deleteConfirmation as jest.Mock).mockReturnValue({ afterClosed$: of(true) });
      const deleteButton = component.mepGrid.gridOptions.toolbarOptions.items.find(
        (x) => x.template === 'deleteAction'
      );
      deleteButton.itemClicked(undefined);

      expect(layersFacade.deleteLayerTemplate).not.toHaveBeenCalled();
    });

    it('should NOT delete a layer template if the delete popup is still active', () => {
      createComponent();

      const selectedRowsData = [
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description:
            'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
        },
      ];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;

      component.mepGrid.gridOptions.onSelectionChanged(args);

      (dialogService.deleteConfirmation as jest.Mock).mockReturnValue({ afterClosed$: of(false) });
      const deleteBUtton = component.mepGrid.gridOptions.toolbarOptions.items.find(
        (x) => x.template === 'deleteAction'
      );
      deleteBUtton.itemClicked(undefined);

      expect(layersFacade.deleteLayerTemplate).not.toHaveBeenCalled();
    });
  });

  describe('createLayerTemplate', () => {
    it('should toggle the create layer template popup window', () => {
      createComponent();

      const createButton = component.mepGrid.gridOptions.toolbarOptions.items.find(
        (x) => x.template === 'createAction'
      );
      createButton.itemClicked(undefined);

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.createEditPopupTitle).toEqual('layersFeature.layerTemplates.newLayerTemplate');
    });
  });

  describe('editLayerTemplate', () => {
    it('should toggle the edit layer template popup window', () => {
      createComponent();

      const selectedRowsData = [
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description: 'description',
          layers: [{}],
        },
      ];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      component.mepGrid.gridOptions.onSelectionChanged(args);

      const editButton = component.mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');
      editButton.itemClicked(undefined);

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.createEditPopupTitle).toEqual('layersFeature.layerTemplates.editLayerTemplate');
    });

    it('should load layer nodes for selected layer template if it does not have any', () => {
      const layerTemplatesBehaviorSubject = new BehaviorSubject<LayerTemplate[]>([]);
      layersFacade.layerTemplates$ = layerTemplatesBehaviorSubject.asObservable();

      createComponent();

      const selectedRowsData = [
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description: 'description',
          layers: [],
        },
      ];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      component.mepGrid.gridOptions.onSelectionChanged(args);

      const editButton = component.mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');
      editButton.itemClicked(undefined);

      expect(layersFacade.loadLayerTemplateLayerNodes).toHaveBeenCalledWith(selectedRowsData[0].id);
      expect(layersFacade.toggleSaveLayerTemplateDialog).not.toHaveBeenCalled();

      // simulate that layer nodes were loaded
      layerTemplatesBehaviorSubject.next([
        {
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industries: ['Electrical'],
          description: 'description',
          layers: [{ id: 'layer-1', nodeName: 'Layer 1' } as LayerNode],
        },
      ]);

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
    });
  });

  describe('onCreateLayerTemplateCanceled', () => {
    it('should toggle the create layer template popup window', () => {
      createComponent();

      component.onCreateLayerTemplateCanceled();

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
    });
  });
});
