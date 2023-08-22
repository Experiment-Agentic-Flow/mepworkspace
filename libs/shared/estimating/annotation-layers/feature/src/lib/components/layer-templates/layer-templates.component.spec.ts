import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

import { LayerTemplatesComponent } from './layer-templates.component';

describe('LayerTemplatesComponent', () => {
  let component: LayerTemplatesComponent;
  let fixture: ComponentFixture<LayerTemplatesComponent>;

  let stateService: StateService;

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

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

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
      createComponent();
      component.gridOptions.dataSource = [
        <LayerTemplate>{
          id: 'layer-template-1',
          name: 'Layer Template 1',
          industry: 'Electrical',
          description:
            'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
        },
      ];
      fixture.detectChanges();
      const searchPanelItem = { location: 'before', name: 'searchPanel' };
      const args = <any>{ toolbarOptions: { items: [searchPanelItem] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(searchPanelItem).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });
});
