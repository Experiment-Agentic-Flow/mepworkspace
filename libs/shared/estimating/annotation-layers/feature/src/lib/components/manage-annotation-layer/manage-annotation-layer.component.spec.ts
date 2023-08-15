import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ManageAnnotationLayerComponent } from './manage-annotation-layer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Directive, Input } from '@angular/core';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockComponent, MockDirective } from 'ng-mocks';
import { NewLayerComponent } from '../new-layer/new-layer.component';
import { of } from 'rxjs';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageAnnotationLayersGridConfig } from './configuration/manage-annotation-layer.grid.config';
import { StateService } from '../../application-services/state.service';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

const layersFacadeStub = {
  toggleCreateLayerDialog() {},
  activeLayers$: of([]),
  isPopupVisible$: of(),
  isLayerSaveInProgress$: of(),
  deleteLayer() {},
  setSelectedLayer() {},
  clearSelectedLayer() {},
};

const dialogServiceStub: MepDialogService = <any>{
  deleteConfirmation() {},
};

const stateServiceStub = {
  styles$: of([]),
};

const layersGridConfigMock = {
  getGridOptions() {
    return {
      sorting: {
        mode: '',
      },
      editing: {
        mode: '',
      },
      scrolling: {
        showScrollbar: '',
      },
      paging: {
        pageSize: 0,
        enabled: false,
      },
      selectedRowKeys: [],
      selection: {
        mode: 'single',
      },
      remoteOperations: false,
      dataSource: {
        data: [{ id: 'test' }],
      },
      hoverStateEnabled: false,
      stateStoring: { storageKey: '' },
    };
  },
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
        MockDirective(SpinnerDirective),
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
        { provide: MepDialogService, useValue: dialogServiceStub },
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
  });

  it('should trigger onAddLayer() when user clicks on add layer toolbar', () => {
    spyOn(component, 'onAddLayer');
    component.onActionItemClicked('add');
    fixture.detectChanges();
    expect(component.onAddLayer).toHaveBeenCalled();
  });

  it('should trigger onDeleteLayer() when user clicks on delete layer toolbar', () => {
    spyOn(component, 'onDeleteLayer');
    component.onActionItemClicked('delete');
    fixture.detectChanges();
    expect(component.onDeleteLayer).toHaveBeenCalled();
  });

  it('should trigger onEditLayer() when user clicks on edit layer toolbar', () => {
    spyOn(component, 'onEditLayer');
    component.onActionItemClicked('edit');
    fixture.detectChanges();
    expect(component.onEditLayer).toHaveBeenCalled();
  });

  it('should not trigger onAddLayer() when user clicks on other tool', () => {
    spyOn(component, 'onAddLayer');
    component.onActionItemClicked('some-other-tool');
    fixture.detectChanges();
    expect(component.onAddLayer).not.toHaveBeenCalled();
  });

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
        _$content: [{ style: { overflow: 'disable' } }],
      },
    };

    component.onShowing(event);
    fixture.detectChanges();
  });

  it('should call mepGrid refresh() on ngOnInit()', () => {
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'refresh');

    component.ngOnInit();
    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  describe('onDeleteLayer()', () => {
    let dialogService: MepDialogService;
    let layersFacade: LayersFacade;

    beforeEach(() => {
      dialogService = TestBed.inject(MepDialogService);
      layersFacade = TestBed.inject(LayersFacade);
    });

    it('should call layersFacadeStub.deleteLayer if dialogResult is true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const deleteLayerSpy = spyOn(layersFacade, 'deleteLayer');

      component.onDeleteLayer();
      fixture.detectChanges();

      expect(deleteLayerSpy).toHaveBeenCalled();
    });

    it('should not call layersFacadeStub.deleteLayer if dialogResult is false', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const deleteLayerSpy = spyOn(layersFacade, 'deleteLayer');

      component.onDeleteLayer();
      fixture.detectChanges();

      expect(deleteLayerSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged()', () => {
    it(`should setSelectedLayer with selected row id`, () => {
      const layersFacade = TestBed.inject(LayersFacade);
      const facadeSpy = spyOn(layersFacade, 'setSelectedLayer');

      const eventData = <any>{ selectedRowsData: [{ id: '1' }] };

      component.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(facadeSpy).toHaveBeenCalledWith('1');
    });
    it(`should clearSelectedLayer when no row is selected`, () => {
      const layersFacade = TestBed.inject(LayersFacade);
      const facadeSpy = spyOn(layersFacade, 'clearSelectedLayer');

      const eventData = <any>{ selectedRowsData: [] };

      component.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(facadeSpy).toHaveBeenCalled();
    });

    it(`should setSelectedLayer on onSelectionChanged() of grid`, () => {
      const layersFacade = TestBed.inject(LayersFacade);
      const facadeSpy = spyOn(layersFacade, 'setSelectedLayer');

      const eventData = <any>{ selectedRowsData: [{ id: '1' }] };

      component.gridOptions.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(facadeSpy).toHaveBeenCalledWith('1');
    });
  });

  describe('onRowClick', () => {
    it('should deselect the rows on the data grid when selectionChangedRaised is false', () => {
      const mockEvent = {
        component: {
          getSelectedRowKeys() {
            return 'test-id';
          },
          deselectRows() {},
        },
      };

      component.selectionChangedRaised = false;
      spyOn(mockEvent.component, 'getSelectedRowKeys');
      spyOn(mockEvent.component, 'deselectRows');

      component.onRowClick(mockEvent);

      expect(mockEvent.component.getSelectedRowKeys).toHaveBeenCalled();
      expect(mockEvent.component.deselectRows).toHaveBeenCalled();
      expect(component.selectionChangedRaised).toBe(false);
    });

    it('should not deselect the rows on the data grid when selectionChangedRaised is true', () => {
      component.selectionChangedRaised = true;
      component.onRowClick(<any>{});
      expect(component.selectionChangedRaised).toBe(false);
    });
  });

  describe('onEditLayer', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const layersFacade = TestBed.inject(LayersFacade);
      const facadeSpy = spyOn(layersFacade, 'toggleCreateLayerDialog');
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['layer-id-1'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['layer-id-1'];
      component.onEditLayer();
      fixture.detectChanges();

      expect(facadeSpy).toHaveBeenCalled();
    });
  });
});
