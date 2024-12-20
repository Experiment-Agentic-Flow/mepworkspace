import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ImportLayersFromLayerTemplateComponent } from '../import-layer-templates/import-layers-from-layer-template.component';
import { NewLayerComponent } from '../new-layer/new-layer.component';
import { ManageAnnotationLayersGridConfig } from './configuration/manage-annotation-layer.grid.config';
import { ManageAnnotationLayerComponent } from './manage-annotation-layer.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

const dialogServiceStub: MepDialogService = <any>{
  deleteConfirmation() {},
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
  let layersFacade: LayersFacade;
  let stateService: StateService;

  beforeEach(async () => {
    layersFacade = MockService(LayersFacade, {
      activeLayers$: of([]),
      isCreateOrEditLayerPopupVisible$: of(false),
      isLayerSaveInProgress$: of(false),
      isImportLayerTemplatePopupVisible$: of(false),
    });
    spyOnAllFunctions(layersFacade);

    stateService = MockService(StateService, {
      jobStyles$: of([]),
    });

    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        ManageAnnotationLayerComponent,
        SliderPanelComponent,
        MockDirective(SpinnerDirective),
        MockComponent(NewLayerComponent),
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        CdkTrapFocusStubDirective,
        MockComponent(ImportLayersFromLayerTemplateComponent),
      ],
      providers: [
        { provide: LayersFacade, useValue: layersFacade },
        { provide: ManageAnnotationLayersGridConfig, useFactory: () => layersGridConfigMock },
        { provide: StateService, useValue: stateService },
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
    jest.spyOn(component.sliderClosed, 'emit').mockImplementation(() => {});
    component.onClose();
    fixture.detectChanges();
    expect(component.sliderClosed.emit).toHaveBeenCalled();
  });

  it('should trigger onAddLayer() when user clicks on add layer toolbar', () => {
    jest.spyOn(component, 'onAddLayer').mockImplementation(() => {});
    component.onActionItemClicked('add');
    fixture.detectChanges();
    expect(component.onAddLayer).toHaveBeenCalled();
  });

  it('should trigger onDeleteLayer() when user clicks on delete layer toolbar', () => {
    jest.spyOn(component, 'onDeleteLayer').mockImplementation(() => {});
    component.onActionItemClicked('delete');
    fixture.detectChanges();
    expect(component.onDeleteLayer).toHaveBeenCalled();
  });

  it('should trigger onEditLayer() when user clicks on edit layer toolbar', () => {
    jest.spyOn(component, 'onEditLayer').mockImplementation(() => {});
    component.onActionItemClicked('edit');
    fixture.detectChanges();
    expect(component.onEditLayer).toHaveBeenCalled();
  });

  it('should not trigger onAddLayer() when user clicks on other tool', () => {
    jest.spyOn(component, 'onAddLayer').mockImplementation(() => {});
    component.onActionItemClicked('some-other-tool');
    fixture.detectChanges();
    expect(component.onAddLayer).not.toHaveBeenCalled();
  });

  it('should call toggleCreateLayerDialog with true on onAddLayer()', () => {
    component.onAddLayer();
    fixture.detectChanges();

    expect(layersFacade.toggleCreateLayerDialog).toHaveBeenCalledWith(true);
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
    const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

    const stateService = TestBed.inject(StateService);
    stateService.jobStyles$ = of([{} as Style]);

    component.ngOnInit();
    fixture.detectChanges();

    expect(refreshGridSpy).toHaveBeenCalledTimes(1);
  });

  describe('onDeleteLayer()', () => {
    let dialogService: MepDialogService;

    beforeEach(() => {
      dialogService = TestBed.inject(MepDialogService);
    });

    it('should call layersFacadeStub.deleteLayer if dialogResult is true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.onDeleteLayer();
      fixture.detectChanges();

      expect(layersFacade.deleteLayer).toHaveBeenCalled();
    });

    it('should not call layersFacadeStub.deleteLayer if dialogResult is false', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });

      component.onDeleteLayer();
      fixture.detectChanges();

      expect(layersFacade.deleteLayer).not.toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged()', () => {
    it(`should setSelectedLayer with selected row id`, () => {
      const eventData = <any>{ selectedRowsData: [{ id: '1' }] };

      component.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(layersFacade.setSelectedLayer).toHaveBeenCalledWith('1');
    });
    it(`should clearSelectedLayer when no row is selected`, () => {
      const eventData = <any>{ selectedRowsData: [] };

      component.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(layersFacade.clearSelectedLayer).toHaveBeenCalled();
    });

    it(`should setSelectedLayer on onSelectionChanged() of grid`, () => {
      const eventData = <any>{ selectedRowsData: [{ id: '1' }] };

      component.gridOptions.onSelectionChanged(eventData);
      fixture.detectChanges();

      expect(layersFacade.setSelectedLayer).toHaveBeenCalledWith('1');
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
      jest.spyOn(mockEvent.component, 'getSelectedRowKeys').mockImplementation();
      jest.spyOn(mockEvent.component, 'deselectRows').mockImplementation(() => {});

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

      expect(layersFacade.toggleCreateLayerDialog).toHaveBeenCalled();
    });
  });

  describe('onCreateLayerCanceled()', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      component.onCreateLayerCanceled();
      fixture.detectChanges();

      expect(layersFacade.toggleCreateLayerDialog).toHaveBeenCalledWith(false);
    });
  });

  describe('onImportLayerTemplateCanceled()', () => {
    it('should call toggleImportLayerTemplateDialog on the styles facade', () => {
      component.onImportLayerTemplateCanceled();
      fixture.detectChanges();

      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });
  });

  describe('onActionItemClicked()', () => {
    it('should call onAddLayer() when user clicks on add layer toolbar', () => {
      jest.spyOn(component, 'onAddLayer').mockImplementation(() => {});
      component.onActionItemClicked('add');
      fixture.detectChanges();
      expect(component.onAddLayer).toHaveBeenCalled();
    });

    it('should call onDeleteLayer() when user clicks on delete layer toolbar', () => {
      jest.spyOn(component, 'onDeleteLayer').mockImplementation(() => {});
      component.onActionItemClicked('delete');
      fixture.detectChanges();
      expect(component.onDeleteLayer).toHaveBeenCalled();
    });

    it('should call onEditLayer() when user clicks on edit layer toolbar', () => {
      jest.spyOn(component, 'onEditLayer').mockImplementation(() => {});
      component.onActionItemClicked('edit');
      fixture.detectChanges();
      expect(component.onEditLayer).toHaveBeenCalled();
    });

    it('should call layersFacade.toggleImportLayerTemplateDialog() when user clicks on import layer template toolbar', () => {
      component.onActionItemClicked('custom');
      fixture.detectChanges();
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it('should do nothing when user clicks on other tool', () => {
      jest.spyOn(component, 'onAddLayer').mockImplementation(() => {});
      jest.spyOn(component, 'onEditLayer').mockImplementation(() => {});
      jest.spyOn(component, 'onDeleteLayer').mockImplementation(() => {});

      component.onActionItemClicked('some-other-tool');
      fixture.detectChanges();

      expect(component.onAddLayer).not.toHaveBeenCalled();
      expect(component.onEditLayer).not.toHaveBeenCalled();
      expect(component.onDeleteLayer).not.toHaveBeenCalled();
      expect(layersFacade.toggleImportLayerTemplateDialog).not.toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should add import layer template toolbar item', () => {
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.toolbarItems.map((item) => item.template)).toContain('customAction');
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      jest.spyOn(component.unsubscribe, 'next').mockImplementation(() => {});

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
    });
  });
});
