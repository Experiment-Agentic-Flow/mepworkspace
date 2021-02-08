import { async, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { AspNetOptionsService, SummaryDataAccessConfig, SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { SummaryGridComponent } from './summary-grid.component';

describe('SummaryGridComponent', () => {
  const stateServiceStub = { contentViewType$: of(ContentViewType.NAMechanical), 
    get selectedEstimateId$() {
      return of('estimate-1');
    },
  };

  const aspNetOptionsServiceStub = {
    getOptions() {}
  }

  const summaryFacadeStub = {
    pricedItems$: of([]),
    vendors$: of(undefined),
    updatePricedItemDiscountMultiplier() { },
    updatePricedItemNetPrice() { },
    updatePricedItemLaborHours() { },
    updatePricedItemVendor() { },
    saveSummary() { }
  };

  const translocoServiceStub = {
    translate() { }
  };

  const routerStub = {
    navigate() { }
  };

  const gridConfig = {
    options: {
      editing: {
        mode: undefined
      },
      scrolling: {
        showScrollbar: undefined
      },
      sorting: {
        mode: 'none'
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      columns: [
        {
          dataField: 'vendor',
          lookup: undefined
        }
      ],
      dataSource: {}
    }
  };

  const gridConfigFactoryStub = {
    getGridOptions() {
      return gridConfig.options;
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SummaryGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: AspNetOptionsService, useFactory: () => aspNetOptionsServiceStub },
        { provide: SummaryDataAccessConfig, useValue: {} }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set specific configuration to the grid', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    expect(mepGrid.gridOptions.onContentReady).toBeDefined();
    expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    expect(mepGrid.gridOptions.onEditorPreparing).toBeDefined();
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should navigate to takeoff when click link from no data text', fakeAsync(() => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      tick(100);

      noDataSpan.getElementsByTagName('a')[0].click();

      expect(router.navigate).toHaveBeenCalledWith(['/takeoff']);
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          }
        }
      };

      window.dispatchEvent(new Event('resize'));
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));
  });

  it('should use selectedEstimateId to create the custom store for the summary datagrid', () => {
    debugger;
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));

    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.dataSource).toBeDefined();
  });

  // Won't work without update connecting to get summary items from new service
  // it('should create a custom vendor', () => {
  //   const summaryFacade = TestBed.inject(SummaryFacade);
  //   summaryFacade.vendors$ = of([{ vendor: 'vendor1' }, { vendor: 'vendor2' }]);

  //   const fixture = TestBed.createComponent(SummaryGridComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   const editorOptions: any = component.gridOptions.columns[0].editorOptions;
  //   const vendor = editorOptions.onCustomItemCreating({ text: 'vendor3' });

  //   expect(vendor).toEqual({ vendor: 'vendor3' });
  // });

  describe('onEditorPreparing', () => {
    it('should cancel discount multiplier edit when price is zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 0 } },
        component: { cancelEditData() { } }
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when price is greater than zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 1 } },
        component: { cancelEditData() { } }
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });
  });
});
