import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

import { LayerTemplatesComponent } from './layer-templates.component';

describe('LayerTemplatesComponent', () => {
  let component: LayerTemplatesComponent;
  let fixture: ComponentFixture<LayerTemplatesComponent>;
  let layersFacade: LayersFacade;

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

  describe('onCreateLayerTemplateCanceled', () => {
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

      component.onCreateLayerTemplateCanceled();
      fixture.detectChanges();

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
    });
  });
});
