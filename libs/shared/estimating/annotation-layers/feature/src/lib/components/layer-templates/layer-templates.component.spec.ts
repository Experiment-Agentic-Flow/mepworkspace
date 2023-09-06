import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

import { LayerTemplatesComponent } from './layer-templates.component';
import { EventInfo } from 'devextreme/events';
import dxDataGrid, { SelectionChangedInfo } from 'devextreme/ui/data_grid';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { take } from 'rxjs/operators';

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
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [LayerTemplatesComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: LayerTemplatesGridConfig, useFactory: () => layerTemplatesGridConfigMock },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateService },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: MepDialogService, useValue: dialogService },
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
    it('should enable delete button if a row is selected', (done) => {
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
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);
      fixture.detectChanges();

      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');

      item.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(false);

        done();
      });
    });

    it('should disable delete button if a row was NOT selected', (done) => {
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

      const selectedRowsData = [];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);
      fixture.detectChanges();

      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');

      item.disableItem$.pipe(take(1)).subscribe((disableItem) => {
        expect(disableItem).toEqual(true);

        done();
      });
    });
  });

  describe('onDeleteLayerTemplate', () => {
    it('should delete the layer template', () => {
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
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);
      fixture.detectChanges();

      (dialogService.deleteConfirmation as jasmine.Spy).and.returnValue({ afterClosed$: of(true) });
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(layersFacade.deleteLayerTemplate).toHaveBeenCalledWith(selectedRowsData[0].id);
    });

    it('should NOT delete a layer template if a row was NOT selected', () => {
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

      const selectedRowsData = [];
      const args = { selectedRowsData } as EventInfo<dxDataGrid> & SelectionChangedInfo;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);
      fixture.detectChanges();

      (dialogService.deleteConfirmation as jasmine.Spy).and.returnValue({ afterClosed$: of(true) });
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(layersFacade.deleteLayerTemplate).not.toHaveBeenCalled();
    });

    it('should NOT delete a layer template if the delete popup is still active', () => {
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
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(args);
      fixture.detectChanges();

      (dialogService.deleteConfirmation as jasmine.Spy).and.returnValue({ afterClosed$: of(false) });
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(layersFacade.deleteLayerTemplate).not.toHaveBeenCalled();
    });
  });

  describe('createLayerTemplate', () => {
    it('should toggle the create layer template popup window', () => {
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

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'createAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.createEditPopupTitle).toEqual('en.layersFeature.layerTemplates.newLayerTemplate');
    });
  });

  describe('onCreateStyleCanceled', () => {
    it('should toggle the create layer template popup window', () => {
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

      component.onCreateStyleCanceled();
      fixture.detectChanges();

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
    });
  });
});
