import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ManageAnnotationLayerComponent } from './manage-annotation-layer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { Directive, Input } from '@angular/core';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent } from 'ng-mocks';
import { NewLayerComponent } from '../new-layer/new-layer.component';
import { of } from 'rxjs';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageAnnotationLayersGridConfig } from './configuration/manage-annotation-layer.grid.config';
import { StateService } from '../../application-services/state.service';


@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

const layersFacadeStub = {
  toggleCreateLayerDialog() { },
  layers$: of([]),
  isPopupVisible$: of(),
  isLayerSaveInProgress$: of()
};
const stateServiceStub = {
  styles$: of([]),
};
const layersGridConfigMock = {
  getGridOptions() {
    return {
      sorting: {
        mode: ""
      },
      editing: {
        mode: ""
      },
      scrolling: {
        showScrollbar: ""
      },
      paging: {
        pageSize: 0,
        enabled: false
      },
      selectedRowKeys: [],
      selection: {
        mode: "single",
      },
      remoteOperations: false,
      dataSource: {
        data: [{ id: "test" }]
      },
      hoverStateEnabled: false,
      stateStoring: { storageKey: '' }
    }
  }
};

describe('ManageAnnotationLayerComponent', () => {
  let component: ManageAnnotationLayerComponent;
  let fixture: ComponentFixture<ManageAnnotationLayerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [
        ManageAnnotationLayerComponent,
        SliderPanelComponent,
        MockComponent(SpinnerDirective),
        MockComponent(NewLayerComponent),
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        CdkTrapFocusStubDirective,
      ],
      providers: [
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: ManageAnnotationLayersGridConfig, useFactory: () => layersGridConfigMock },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageAnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should emit sliderClosed when user clicks on close', () => {
    spyOn(component.sliderClosed, 'emit');
    component.onClose();
    fixture.detectChanges();
    expect(component.sliderClosed.emit).toHaveBeenCalled();
  })

  it('should trigger onAddLayer() when user clicks on add layer toolbar', () => {
    spyOn(component, 'onAddLayer');
    component.onActionItemClicked('add');
    fixture.detectChanges();
    expect(component.onAddLayer).toHaveBeenCalled();
  })

  it('should not trigger onAddLayer() when user clicks on other tool', () => {
    spyOn(component, 'onAddLayer');
    component.onActionItemClicked('some-other-tool');
    fixture.detectChanges();
    expect(component.onAddLayer).not.toHaveBeenCalled();
  })

  it('should call toggleCreateLayerDialog with true on onAddLayer()', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'toggleCreateLayerDialog');

    component.onAddLayer();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalledWith(true);
  });


  it('should call toggleManageLayerSlider with false on onCreateLayerCanceled()', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'toggleCreateLayerDialog');

    component.onCreateLayerCanceled();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalledWith(false);
  });

  it('should set overflow on onShowing()', () => {
    const event = <any>{
      component: {
        _$content: [{ style: { overflow: 'disable' } }]
      }
    }

    component.onShowing(event);
    fixture.detectChanges();
  });
  
  it('should call mepGrid refresh() on ngOnInit()', () => {
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() { } } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'refresh');
    
    component.ngOnInit();
    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  describe('Node Name calculateCellValue', () => {
    it(`should translate the node name based on the rowData when node name is Default`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (key) => {
        return <any>'Default';
      };

      expect(component.name.calculateCellValue({ nodeName: 'Default' })).toEqual('Default');
    });

    it(`should set the node name based on the rowData when node name is not Default`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (key) => {
        return <any>'Test';
      };

      expect(component.name.calculateCellValue({ nodeName: 'Test' })).toEqual('Test');
    });
  });
});
