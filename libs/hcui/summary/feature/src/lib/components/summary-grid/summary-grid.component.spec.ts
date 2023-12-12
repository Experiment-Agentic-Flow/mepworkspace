import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  EstimateLineItemSummaryService,
  MantaEmailRequestModel,
  ProcurementService,
  QuoteCreateRequestModel,
  StateService,
  SummaryDataAccessConfig,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PricingStatusComponent } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { IdentifierSource, PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { MEPGridComponent, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject, throwError } from 'rxjs';
import { FilteringService } from '../../services/filtering.service';
import { NotificationService } from '../../services/notification.service';
import { SendQuoteComponent } from '../send-quote/send-quote.component';
import { SendToProcurementComponent } from '../send-to-procurement/send-to-procurement.component';
import { SummaryGridColumnDefinition } from './configuration/summary-grid-column-definition';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { SummaryGridComponent } from './summary-grid.component';
import DataSource from 'devextreme/data/data_source';

describe('SummaryGridComponent', () => {
  const mockGridOptions = () => {
    return {
      editing: {},
      grouping: {},
      scrolling: {},
      sorting: {},
      onOptionChanged: undefined,
      columns: [
        <any>'itemId',
        'catalogNumber',
        'drawing',
        'itemDescription',
        'labor',
        'priceUnit',
        'laborUnit',
        'priceTotal',
        'laborTotal',
      ],
      paging: {},
      toolbarOptions: <MEPToolbarOptions>{},
      filterRow: {},
    };
  };

  beforeEach(waitForAsync(() => {
    const notificationServiceStub = {
      priceUpdateNotification$: new Subject<any>().asObservable(),
      missingPriceNotification$: new Subject<any>().asObservable(),
      missingLaborNotification$: new Subject<any>().asObservable(),
      notifications$: new Subject<any>().asObservable(),
    };

    const stateServiceStub = MockService(StateService, {
      contentViewType$: of(ContentViewType.NAMechanical),
      selectedCustomer$: EMPTY,
      selectedEstimateId$: EMPTY,
      selectedEstimate$: EMPTY,
      sessionToken$: EMPTY,
      allDrawings$: EMPTY,
      estimatePhysicalDrawings$: EMPTY,
      currencySymbol$: of('US'),
      estimateWbsTrees$: EMPTY,
      userId$: EMPTY,
      isProcurementEnabled$: EMPTY,
      isSupplierPricingEnabled$: EMPTY,
      isSupplierPricingUKEnabled$: EMPTY,
      isSupplierPricingNAMechEnabled$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      getWorkBreakdownTreeIdColors() {
        return of([]);
      },
      publishItemsForDistributorPricing() {},
    });

    const summaryFacadeStub = MockService(SummaryFacade, {
      priceUpdateEstimateLineItemsLoaded$: EMPTY,
      priceUpdateEstimateLineItems$: EMPTY,
      summaryGridLoaded$: EMPTY,

      areMissingLaborItemsFiltered$: EMPTY,
      areMissingPriceItemsFiltered$: EMPTY,
      arePricingUpdateItemsFiltered$: EMPTY,
      clearNotificationsFilter() {},
    });

    const estimateLineItemSummaryServiceStub = MockService(EstimateLineItemSummaryService, {
      getDataSourceConfiguration: () => <any>{},
      createAndSendQuote: () => EMPTY,
    });

    const routerStub = MockService(Router);

    const columnDefinitionsStub = MockService(SummaryGridColumnDefinition, {
      priceTotal: {},
      laborTotal: {},
      unitPrice: {},
      labor: {},
      netPrice: {},
      workBreakdownExtendedColumns: [],
      itemDescription: {},
    });

    const gridConfigFactoryStub = MockService(SummaryGridConfigFactory, {
      getGridOptions: () => mockGridOptions(),
    });

    const filteringServiceStub = MockService(FilteringService, {
      filter$: EMPTY,
    });

    const toastServiceStub = MockService(ToastService);

    const dialogServiceStub = <any>{ open() {} };
    const procurementServiceStub = { publishItemsForContentProcurement() {} };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [
        SummaryGridComponent,
        MockDirective(SpinnerDirective),
        MockComponent(MEPGridComponent),
        MockComponent(PricingStatusComponent),
        MockComponent(SendQuoteComponent),
        MockComponent(SendToProcurementComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SummaryGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SummaryGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: SummaryDataAccessConfig, useValue: {} },
        { provide: FilteringService, useFactory: () => filteringServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: NotificationService, useFactory: () => notificationServiceStub },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: ProcurementService, useFactory: () => procurementServiceStub },
      ],
    })
      .overrideComponent(SummaryGridComponent, {
        set: { providers: [{ provide: SummaryGridConfigFactory, useValue: gridConfigFactoryStub }] },
      })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should show scrollbars on hover', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should allow virtual scroll and on demand loading', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should load only 100 data on demand', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should allow sorting on multiple columns', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should allow selection on multiple columns', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
      expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
      expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
    });

    it('should allow cell level editing', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should perform remote operations', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.remoteOperations).toEqual({
        filtering: true,
        grouping: true,
        paging: true,
        sorting: true,
        summary: true,
      });
    });

    it('should use selectedEstimateId to create the custom store for the summary datagrid', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.sessionToken$ = of(<any>{ accessToken: 'access-token' });

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getDataSourceConfiguration')
        .withArgs({ estimateId: 'estimate-id', authorizationToken: 'access-token' })
        .and.returnValue({ dataSource: <any>['item 1', 'item 2'], store: <any>{} });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
    });

    it('should defined extension methods for other grid activities', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.extensionMethods).toBeDefined();
    });

    it('should have the spinner disabled initially', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });

    it('should enable column picker', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.showColumnPicker).toBeTruthy();
    });

    it('should emit an emptyGridStatus event with a false value when the content is ready and the grid is not empty', fakeAsync(() => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const emptyGridStatusSpy = spyOn(fixture.componentInstance.emptyGridStatus, 'emit');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.dataSource = new DataSource(['item 1', 'item 2']);
      mepGrid.gridOptions.dataSource.items = () => ['item 1', 'item 2'];
      console.log(mepGrid.gridOptions.dataSource.items());
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(emptyGridStatusSpy).toHaveBeenCalledWith(false);
    }));

    it('should emit an emptyGridStatus event with a true value when the content is ready and the grid is empty', fakeAsync(() => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const emptyGridStatusSpy = spyOn(fixture.componentInstance.emptyGridStatus, 'emit');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.dataSource = new DataSource([]);
      mepGrid.gridOptions.dataSource.items = () => [];
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(emptyGridStatusSpy).toHaveBeenCalledWith(true);
    }));
  });

  describe('Notify Empty Value Change', () => {
    it('should emit the property name when a cell value changes to empty / 0', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      let emptyPropertyResult;
      fixture.componentInstance.emptyValueChanged.subscribe((property) => (emptyPropertyResult = property));

      const rowUpdateArgs = <any>{
        newData: { netPrice: 0 },
        oldData: { netPrice: 100 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });

      expect(emptyPropertyResult).toEqual('netPrice');
    });

    it('should emit the property name when a cell value changes to no longer being empty / 0', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      let emptyPropertyResult;
      fixture.componentInstance.emptyValueChanged.subscribe((property) => (emptyPropertyResult = property));

      const rowUpdateArgs = <any>{
        newData: { netPrice: 100 },
        oldData: { netPrice: 0 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });

      expect(emptyPropertyResult).toEqual('netPrice');
    });

    it('should NOT emit any property names when there has been no change to the cell empty state', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      let emptyPropertyResult;
      fixture.componentInstance.emptyValueChanged.subscribe((property) => (emptyPropertyResult = property));

      const rowUpdateArgs = <any>{
        newData: { netPrice: 200 },
        oldData: { netPrice: 100 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });

      expect(emptyPropertyResult).toBeUndefined();
    });
  });

  describe('Summary Totals', () => {
    it('should customize the text for the totals label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('Totals');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      expect(mepGrid.gridOptions.summary.totalsLabelText).toEqual('Totals');
    });

    describe('groupItems', () => {
      it('should set configuration for "priceTotal" and "laborTotal" columns', () => {
        const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        expect(mepGrid.gridOptions.summary.groupItems[0]).toEqual(
          jasmine.objectContaining({
            column: columnDefinition.priceTotal.dataField,
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
        expect(mepGrid.gridOptions.summary.groupItems[1]).toEqual(
          jasmine.objectContaining({
            column: columnDefinition.laborTotal.dataField,
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
      });

      it('should customize text for priceTotal', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const result = mepGrid.gridOptions.summary.groupItems[0].customizeText({ value: 2 });

        expect(result).toEqual('2.00');
      });

      it('should customize text for laborTotal', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const result = mepGrid.gridOptions.summary.groupItems[1].customizeText({ value: 2 });

        expect(result).toEqual('2.000');
      });
    });

    describe('totalItems', () => {
      it('should set configuration for "priceTotal" and "laborTotal" columns', () => {
        const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        expect(mepGrid.gridOptions.summary.totalItems[0]).toEqual(
          jasmine.objectContaining({
            column: columnDefinition.priceTotal.dataField,
            summaryType: 'sum',
          })
        );
        expect(mepGrid.gridOptions.summary.totalItems[1]).toEqual(
          jasmine.objectContaining({
            column: columnDefinition.laborTotal.dataField,
            summaryType: 'sum',
          })
        );
      });

      it('should customize text for priceTotal', () => {
        const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
        translocoLocaleService.setLocale('en-GB');
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const result = mepGrid.gridOptions.summary.totalItems[0].customizeText({ value: 2 });

        expect(result).toEqual('£2.00');
      });

      it('should customize text for laborTotal', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const result = mepGrid.gridOptions.summary.totalItems[1].customizeText({ value: 2 });

        expect(result).toEqual('2.000');
      });
    });
  });

  describe('Download BOM', () => {
    it('should call exportDataGrid with true if there are selected items.', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }, { id: 2 }] });
      const exportDataGridSpy = spyOn(component, 'exportDataGrid');

      component.mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});

      expect(exportDataGridSpy).toHaveBeenCalledWith(true);
    });

    it('should call exportToExcel with false if there are NO selected items.', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const exportDataGridSpy = spyOn(component, 'exportDataGrid');

      component.mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});

      expect(exportDataGridSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('No Data Text', () => {
    it('should re-draw the customized no data message when the window is resized', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1_of_2').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2_of_2').and.returnValue('noDataText2');
      translateSpy.and.callThrough();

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
          },
          refresh() {},
        },
      };

      window.dispatchEvent(new Event('resize'));
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should replace the default no data text with customized message that includes a link to takeoff when there is no data', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1_of_2').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2_of_2').and.returnValue('noDataText2');
      translateSpy.and.callThrough();
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should navigate to takeoff when the no data link is clicked', fakeAsync(() => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1_of_2').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2_of_2').and.returnValue('noDataText2');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      tick(100);

      noDataSpan.getElementsByTagName('a')[0].click();

      expect(router.navigate).toHaveBeenCalledWith(['/takeoff']);
    }));

    it('should not show the customized no data message when the grid has items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 10;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });

    it('should replace the default no data text with a customized message when filters are applied to ANY column', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataClearFiltersText').and.returnValue('noDataFilterText');
      translateSpy.and.callThrough();
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 0;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const optionChangedArgs = <any>{
        fullName: 'columns[13].filterValue',
        value: 100,
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataFilterText');
    }));

    it('should NOT replace the default no data text with a customized message when filters are no longer applied', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataClearFiltersText').and.returnValue('noDataFilterText');
      translateSpy.and.callThrough();
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 0;
          },
        },
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const optionChangedArgs = <any>{
        fullName: 'columns[0].filterValue',
        value: null,
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).not.toEqual('noDataFilterText');
    }));
  });

  describe('Discount Multiplier Editing', () => {
    it('should cancel discount multiplier edit when unit price is zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { unitPrice: 0 } },
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when unit price is greater than zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { unitPrice: 1 } },
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when row is not initialized', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });
  });

  describe('Missing Price / Labor Notifications', () => {
    it('should show missing value notification if labor value is zero', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.labor.dataField = 'laborHours';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.labor.dataField}`]: 0 },
        column: { dataField: columnDefinition.labor.dataField },
      });

      expect(result.visible).toEqual(true);
    });

    it('should hide missing value notification if labor value is greater than zero', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.labor.dataField = 'laborHours';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.labor.dataField}`]: 1 },
        column: { dataField: columnDefinition.labor.dataField },
      });

      expect(result.visible).toEqual(false);
    });

    it('should show missing value notification if net price value is zero', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.netPrice.dataField}`]: 0 },
        column: { dataField: columnDefinition.netPrice.dataField },
      });

      expect(result.visible).toEqual(true);
    });

    it('should hide missing value notification if net price value is greater than zero', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.netPrice.dataField}`]: 1 },
        column: { dataField: columnDefinition.netPrice.dataField },
      });

      expect(result.visible).toEqual(false);
    });
  });

  describe('Supplier Price Cell Icon Notifications', () => {
    it('should show cell icon notification if Net Price is from a supplier', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: columnDefinition.netPrice.dataField },
        data: {
          netPrice: 1.23,
          priceOrigin: 'SupplierPriced',
        },
      });

      expect(result.visible).toEqual(true);
    });

    it('should NOT show cell icon notification if Net Price is not from a supplier', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: columnDefinition.netPrice.dataField },
        data: {
          netPrice: 1.23,
          priceOrigin: undefined,
        },
      });

      expect(result.visible).toEqual(false);
    });
  });

  describe('Net Price Cell Icon Notifications', () => {
    it('should show when the net price is user-defined', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: columnDefinition.netPrice.dataField },
        data: {
          netPrice: 1.23,
          priceOrigin: 'UserDefined',
        },
      });

      expect(result.visible).toEqual(true);
    });

    it('should NOT show when the net price is not user-defined', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinition.netPrice.dataField = 'netPrice';

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: columnDefinition.netPrice.dataField },
        data: {
          netPrice: 1.23,
          priceOrigin: undefined,
        },
      });

      expect(result.visible).toEqual(false);
    });
  });

  describe('Pricing Update Notification', () => {
    it('should show the price update notification if item(s) have updated price', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const summaryFacade = TestBed.inject(SummaryFacade);
      const behaviorSubject = new BehaviorSubject(undefined);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = behaviorSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      fixture.componentInstance.mepGrid = <any>{};
      behaviorSubject.next(<any>[{ itemId: '1' }, { itemId: '2' }]);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { itemId: '1' },
        column: { dataField: columnDefinition.unitPrice.dataField },
      });

      expect(result.visible).toBeTruthy();
    });

    it('should repaint grid after getting updated price detail for an item', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const behaviorSubject = new BehaviorSubject(undefined);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = behaviorSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      fixture.componentInstance.mepGrid = <any>{
        dxGrid: {
          instance: {
            repaint: jasmine.createSpy('repaint'),
          },
        },
      };
      behaviorSubject.next(<any>[{ itemId: '1' }, { itemId: '2' }]);

      expect(fixture.componentInstance.mepGrid.dxGrid.instance.repaint).toHaveBeenCalled();
    });

    it('should not show the price update notification if no item(s) have updated price', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { itemId: '1' },
        column: { dataField: columnDefinition.unitPrice.dataField },
      });

      expect(result.visible).toBeFalsy();
    });

    it('should not show the price update notification if checking price update in progress', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(false);
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>[{ itemId: '1' }]);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { itemId: '1' },
        column: { dataField: columnDefinition.unitPrice.dataField },
      });

      expect(result.visible).toBeFalsy();
    });
  });

  describe('Grid Loading / Filtering', () => {
    it('should load the grid data with the default filter when grid state is NOT loaded ', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.summaryGridLoaded$ = of(false);

      const filteringService = TestBed.inject(FilteringService);
      filteringService.filter$ = of(['estimateId', '=', 'selected-estimate-id']);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          filter: jasmine.createSpy('filter'),
        },
      };
      fixture.componentInstance.ngOnInit();

      expect(component.mepGrid.dxGrid.instance.filter).toHaveBeenCalledWith([
        'estimateId',
        '=',
        'selected-estimate-id',
      ]);
    });

    it('should NOT attempt to load the grid data when grid state is updated to loaded', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadedSubject = new BehaviorSubject(false);
      summaryFacade.summaryGridLoaded$ = loadedSubject.asObservable();

      const filteringService = TestBed.inject(FilteringService);
      filteringService.filter$ = of(['estimateId', '=', 'selected-estimate-id']);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          filter: jasmine.createSpy('filter'),
        },
      };
      fixture.componentInstance.ngOnInit();

      loadedSubject.next(true);

      expect(component.mepGrid.dxGrid.instance.filter).toHaveBeenCalledTimes(1);
    });

    it('should reload the grid data with any filters applied as the filters are updated', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.summaryGridLoaded$ = of(false);

      const filterSubject = new BehaviorSubject(['estimateId', '=', 'selected-estimate-id']);
      const filteringService = TestBed.inject(FilteringService);
      filteringService.filter$ = filterSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          filter: jasmine.createSpy('filter'),
        },
      };
      fixture.componentInstance.ngOnInit();

      filterSubject.next(['netPrice', '=', '0']);

      expect(component.mepGrid.dxGrid.instance.filter).toHaveBeenCalledWith(['netPrice', '=', '0']);
    });

    it('should stop loading grid data when the component has been destroyed', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.summaryGridLoaded$ = of(false);

      const filterSubject = new BehaviorSubject(['estimateId', '=', 'selected-estimate-id']);
      const filteringService = TestBed.inject(FilteringService);
      filteringService.filter$ = filterSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          filter: jasmine.createSpy('filter'),
        },
      };
      fixture.componentInstance.ngOnInit();

      fixture.destroy();
      filterSubject.next(['netPrice', '=', '0']);

      expect(component.mepGrid.dxGrid.instance.filter).toHaveBeenCalledTimes(1);
    });
  });

  describe('Sorting', () => {
    it('should maintain the position of the row being edited when sorting on ANY column(s) with non-distinct values', () => {
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
      spyOnProperty(columnDefinitions, 'itemId', 'get').and.returnValue({
        dataField: 'itemId',
        sortIndex: 99,
      });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const subject = fixture.componentInstance;
      subject.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return {};
          },
        },
      };

      // Act
      const instance = { columnOption: jasmine.createSpy('columnOption') };
      const args = <any>{
        fullName: 'columns[13].sortOrder',
        component: {
          instance: () => instance,
        },
      };

      subject.gridOptions.onOptionChanged(args);

      // Assert
      expect(instance.columnOption).toHaveBeenCalledWith('itemId', {
        sortOrder: 'asc',
        sortIndex: 99,
      });
    });
  });

  describe('customizeExcelCell', () => {
    describe('- on gridCell rowType - ', () => {
      it('should not change anything if it is not an existing customized type', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const exportArgs = { gridCell: { rowType: 'notDataType' }, value: 5 };

        component.customizeExcelCell(exportArgs);

        expect(exportArgs.value).toEqual(5);
      });

      describe('- equals to type of data -', () => {
        describe('- on colum dataField -', () => {
          describe(' - equals to discountMultiplier -', () => {
            it('should set the  number format on 0.000', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: { rowType: 'data', column: { dataField: 'discountMultiplier' }, data: { unitPrice: 0 } },
                value: 5,
                excelCell: {
                  numFmt: '0.0',
                },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.numFmt).toEqual('0.000');
            });

            it('should set discoutMultiplier on null if gridcell data unit price equals 0', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: { rowType: 'data', column: { dataField: 'discountMultiplier' }, data: { unitPrice: 0 } },
                excelCell: { value: 5 },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toBeNull();
            });

            it('should not set discoutMultiplier on null if gridcell data unit price does not equals 0', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: { rowType: 'data', column: { dataField: 'discountMultiplier' }, data: { unitPrice: 1 } },
                excelCell: { value: 5 },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toEqual(5);
            });
          });

          describe(' - not equals to discountMultiplier -', () => {
            it('should not change the args', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const expectedOptions = {
                excelCell: { value: 5 },
                gridCell: { rowType: 'data', column: { dataField: 'abcd' } },
              };

              const exportArgs = {
                excelCell: { value: 5 },
                gridCell: { rowType: 'data', column: { dataField: 'abcd' } },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs).toEqual(expectedOptions);
            });
          });
        });
      });

      describe('- equals of type group-', () => {
        describe('- on column dataField -', () => {
          describe('- equals to drawingId -', () => {
            it('should set no drawing translation when drawing name is not defined', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const translocoService = TestBed.inject(TranslocoService);
              translocoService.translate = jasmine
                .createSpy('translate')
                .and.returnValue('')
                .withArgs('summary.grouping.noDrawing')
                .and.returnValue('No Drawing');
              const exportArgs = {
                gridCell: {
                  rowType: 'group',
                  value: 'invalid-drawing-id',
                  column: { dataField: 'drawingId', caption: 'Drawing' },
                },
                excelCell: { value: 'Drawing' },
              };
              component.requestOptions.estimateId = 'estimateId';
              const stateService = TestBed.inject(StateService);
              stateService.allDrawings$ = of([]);
              fixture.detectChanges();

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toEqual('Drawing: No Drawing');
            });

            it('should set no drawing translation when no drawing is used', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const translocoService = TestBed.inject(TranslocoService);
              translocoService.translate = jasmine
                .createSpy('translate')
                .and.returnValue('')
                .withArgs('summary.grouping.noDrawing')
                .and.returnValue('No Drawing');
              const exportArgs = {
                gridCell: {
                  rowType: 'group',
                  value: 'no-drawing-id',
                  column: { dataField: 'drawingId', caption: 'Drawing' },
                },
                excelCell: { value: 'Drawing' },
              };
              component.requestOptions.estimateId = 'no-drawing-id';
              const stateService = TestBed.inject(StateService);
              stateService.allDrawings$ = of([]);
              fixture.detectChanges();

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toEqual('Drawing: No Drawing');
            });

            it('should set drawing translation when real drawing is associated', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: {
                  rowType: 'group',
                  value: 'real-drawing-id',
                  column: { dataField: 'drawingId', caption: 'Drawing' },
                },
                excelCell: { value: 'Drawing' },
              };
              component.requestOptions.estimateId = 'estimateId';
              const stateService = TestBed.inject(StateService);
              stateService.allDrawings$ = of([<any>{ id: 'real-drawing-id', name: 'Real Drawing' }]);
              fixture.detectChanges();

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toEqual('Drawing: Real Drawing');
            });
          });

          describe('- not equals to drawingId -', () => {
            it('should not change the args', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: {
                  rowType: 'group',
                  column: { dataField: 'otherColumn' },
                },
                value: 'Drawing',
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.value).toEqual('Drawing');
            });
          });
        });
      });
    });
  });

  it('loadCellLookupData() should return the drawingName from allDrawings$ for "drawingId" case', () => {
    const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
    spyOnProperty(columnDefinitions, 'drawing', 'get').and.returnValue({
      dataField: 'drawingId',
    });

    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    const cell = { column: { dataField: 'drawingId' }, data: { key: '199900' } };
    const stateService = TestBed.inject(StateService);

    const estimateId = 'estimateId';
    const drawings = <any>[
      {
        id: '199900',
        name: 'drawing test',
      },
    ];

    stateService.allDrawings$ = of(drawings);
    component.requestOptions.estimateId = estimateId;

    fixture.detectChanges();

    const result = component.loadCellLookupData(cell);

    expect(result).toEqual({ estimateId: estimateId, drawingName: drawings[0].name });
  });

  it('loadCellLookupData() should return the drawingName from estimate physicalDrawings$ for "drawingId" case', () => {
    const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
    spyOnProperty(columnDefinitions, 'drawing', 'get').and.returnValue({
      dataField: 'drawingId',
    });

    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    const cell = { column: { dataField: 'drawingId' }, data: { key: '199900' } };
    const stateService = TestBed.inject(StateService);

    const estimateId = 'estimateId';
    const drawings = <any>[
      {
        id: '2000',
        name: 'drawing test',
      },
    ];

    const physicalDrawings = [
      <PhysicalDrawing>{
        id: '199900',
        name: 'drawingName',
      },
    ];

    stateService.allDrawings$ = of(drawings);
    stateService.estimatePhysicalDrawings$ = of(physicalDrawings);
    component.requestOptions.estimateId = estimateId;

    fixture.detectChanges();

    const result = component.loadCellLookupData(cell);

    expect(result).toEqual({ estimateId: estimateId, drawingName: physicalDrawings[0].name });
  });

  [
    { dataField: 'workBreakdown1', id: 'id1', name: 'Work Breakdown', color: 'red' },
    { dataField: 'workBreakdown2', id: 'id2', name: 'WorkBreakdown2', color: 'yellow' },
  ].forEach((testCase) =>
    it('loadCellLookupData() should return the tree color for workBreakdownExtendedColumns', () => {
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
      columnDefinitions.workBreakdownExtendedColumns = [{ dataField: testCase.dataField }];
      spyOnProperty(columnDefinitions, 'drawing', 'get').and.returnValue({
        dataField: 'drawingId',
      });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      const cell = { column: { dataField: testCase.dataField } };

      const estimateWbsTreeList = [
        <WorkBreakdownTree>{
          id: testCase.id,
          name: testCase.name,
        },
      ];
      const treeIdColors = [
        {
          treeId: testCase.id,
          color: testCase.color,
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.estimateWbsTrees$ = of(estimateWbsTreeList);
      spyOn(stateService, 'getWorkBreakdownTreeIdColors').and.returnValue(of(treeIdColors));

      fixture.detectChanges();

      const result = component.loadCellLookupData(cell);

      expect(result).toEqual({ color: testCase.color });
    })
  );

  it('should set the tree color foreach estimateWbsTrees$ on ngOnInit()', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;

    const estimateWbsTreeList = [
      <WorkBreakdownTree>{
        id: 'id1',
        name: 'Work Breakdown',
      },
    ];
    const treeIdColors = [
      {
        treeId: 'id1',
        color: 'red',
      },
    ];

    const expectedResult = [
      {
        id: 'id1',
        name: 'Work Breakdown',
        color: 'red',
      },
    ];

    const stateService = TestBed.inject(StateService);
    stateService.estimateWbsTrees$ = of(estimateWbsTreeList);
    spyOn(stateService, 'getWorkBreakdownTreeIdColors').and.returnValue(of(treeIdColors));

    fixture.detectChanges();

    expect(component.workBreakdownTrees).toEqual(expectedResult);
  });

  describe('Supplier Pricing', () => {
    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.isSupplierPricingEnabled$ = of(true);
    });

    it('should not configure the supplier pricing status when the functionality is disabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isSupplierPricingEnabled$ = of(false);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const pricingStatus = fixture.debugElement.query(By.css('[data-test="pricing-status"'));
      expect(pricingStatus).toBeNull();
    });

    [
      { isSuccess: true, isPartialSuccess: false, isFinal: true },
      { isSuccess: false, isPartialSuccess: true, isFinal: true },
    ].forEach((status) => {
      it('should refresh the grid with changes when pricing request completes with both success or partial success', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid.dxGrid = <any>{
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        };

        component.onPricingStatusHidden(status);

        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalledWith(true);
      });
    });

    it('should show a success message when the pricing request completes successfully', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.success = jasmine.createSpy('success');

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('summary.grid.priceUpdateSuccessMessage')
        .and.returnValue('translated-success-message');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      };

      component.onPricingStatusHidden({ isSuccess: true, isPartialSuccess: false, isFinal: true });

      expect(toastService.success).toHaveBeenCalledWith('translated-success-message');
    });

    it('should reactivate the grid spinner when pricing request completes successfully', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.isGridLoadPanelDisabled = true;
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh() {},
        },
      };

      const pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);
      pricingStatusComponent.hidden.emit({ isSuccess: true, isPartialSuccess: false, isFinal: true });

      expect(component.isGridLoadPanelDisabled).toEqual(false);
    });

    it('should NOT refresh the grid when the pricing request completes unsuccessfully', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      };

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: false, isFinal: true });

      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it('should show an error message when the pricing request completes unsuccessfully', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.error = jasmine.createSpy('error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.callFake((key) => {
        if (key === 'summary.grid.priceUpdateFailedMessage') {
          return <any>'translated-failure-message';
        }

        return <any>'';
      });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: false, isFinal: true });

      expect(toastService.error).toHaveBeenCalledWith('translated-failure-message');
    });

    it('should show a partial success message when the pricing request contains some failures', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.error = jasmine.createSpy('error');

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('summary.grid.priceUpdatePartialSuccessMessage')
        .and.returnValue('translated-partial-success-message');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      };

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: true, isFinal: true });

      expect(toastService.error).toHaveBeenCalledWith('translated-partial-success-message');
    });

    it('should emit a gridSelectionChanged event with a true value when there is a selection change in the grid and the number of selected rows is > 0', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const gridSelectionChangedSpy = spyOn(fixture.componentInstance.gridSelectionChanged, 'emit');
  
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: ['1', '2'] });
  
      expect(gridSelectionChangedSpy).toHaveBeenCalledWith(true);
    });
  
    it('should emit a gridSelectionChanged event with a false value when there is a selection change in the grid and the number of selected rows is === 0', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      const gridSelectionChangedSpy = spyOn(fixture.componentInstance.gridSelectionChanged, 'emit');
  
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
  
      expect(gridSelectionChangedSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('Get Supplier Prices', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let getPricesToolbarItem: MEPToolbarItem;
    let supplierPricingEnabledSubject: BehaviorSubject<boolean>;
    let supplierPricingUKEnabledSubject: BehaviorSubject<boolean>;
    let supplierPricingNAMechEnabledSubject: BehaviorSubject<boolean>;
    let contentViewTypeSubject: BehaviorSubject<ContentViewType>;

    beforeEach(() => {
      supplierPricingEnabledSubject = new BehaviorSubject(true);
      supplierPricingUKEnabledSubject = new BehaviorSubject(true);
      supplierPricingNAMechEnabledSubject = new BehaviorSubject(false);
      contentViewTypeSubject = new BehaviorSubject(ContentViewType.NAMechanical);
      const stateService = TestBed.inject(StateService);
      stateService.isSupplierPricingEnabled$ = supplierPricingEnabledSubject.asObservable();
      stateService.isSupplierPricingUKEnabled$ = supplierPricingUKEnabledSubject.asObservable();
      stateService.isSupplierPricingNAMechEnabled$ = supplierPricingNAMechEnabledSubject.asObservable();
      stateService.contentViewType$ = contentViewTypeSubject.asObservable();
      stateService.selectedEstimate$ = of(<any>{ id: 'estimate-id-1' });
      stateService.selectedEstimateId$ = of('estimate-id-1');
      fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-get-supplier-prices'
      );
    });

    [
      {
        region: ContentViewType.NAElectrical,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: false,
        expected: true,
      },
      {
        region: ContentViewType.NAElectrical,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: false,
        expected: false,
      },
      {
        region: ContentViewType.NAElectrical,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: true,
        expected: true,
      },
      {
        region: ContentViewType.NAElectrical,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: true,
        expected: false,
      },
      {
        region: ContentViewType.UK,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: false,
        expected: true,
      },
      {
        region: ContentViewType.UK,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: false,
        expected: true,
      },
      {
        region: ContentViewType.UK,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: true,
        expected: false,
      },
      {
        region: ContentViewType.UK,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: true,
        expected: false,
      },
      {
        region: ContentViewType.Swiss,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: false,
        expected: true,
      },
      {
        region: ContentViewType.Swiss,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: false,
        expected: true,
      },
      {
        region: ContentViewType.Swiss,
        isSupplierPricingEnabled: false,
        isSupplierPricingUKEnabled: true,
        expected: true,
      },
      {
        region: ContentViewType.Swiss,
        isSupplierPricingEnabled: true,
        isSupplierPricingUKEnabled: true,
        expected: true,
      },
    ].forEach((testCase) =>
      it(`should ${testCase.expected ? 'hide' : 'show'} get prices button when SupplierPricing feature flag is ${
        testCase.isSupplierPricingEnabled ? 'enabled' : 'not enabled'
      }, SupplierPricingUK feature flag is ${testCase.isSupplierPricingUKEnabled ? 'enabled' : 'not enabled'} for ${
        testCase.region
      }`, () => {
        let isGetPriceButtonHidden: boolean;
        getPricesToolbarItem.hideItem$.subscribe((result) => (isGetPriceButtonHidden = result));
        supplierPricingEnabledSubject.next(testCase.isSupplierPricingEnabled);
        supplierPricingUKEnabledSubject.next(testCase.isSupplierPricingUKEnabled);
        contentViewTypeSubject.next(testCase.region);

        expect(isGetPriceButtonHidden).toEqual(testCase.expected);
      })
    );

    it('should emit a gridSelectionChanged event with a true value when there is a selection change in the grid and the number of selected rows is > 0', () => {
      const gridSelectionChangedSpy = spyOn(fixture.componentInstance.gridSelectionChanged, 'emit');
  
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: ['1', '2'] });
  
      expect(gridSelectionChangedSpy).toHaveBeenCalledWith(true);
    });
  
    it('should emit a gridSelectionChanged event with a false value when there is a selection change in the grid and the number of selected rows is === 0', () => {
      const gridSelectionChangedSpy = spyOn(fixture.componentInstance.gridSelectionChanged, 'emit');
  
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
  
      expect(gridSelectionChangedSpy).toHaveBeenCalledWith(false);
    });

    it('should get grid columns', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;

      contentViewTypeSubject.next(ContentViewType.NAMechanical);
      fixture.detectChanges();

      expect(component['gridConfigFactory'].getGridOptions(ContentViewType.NAMechanical).columns.length).toEqual(9);
      expect(component['gridConfigFactory'].getGridOptions(ContentViewType.NAMechanical).columns).toContain(
        <any>'priceUnit'
      );
      expect(component['gridConfigFactory'].getGridOptions(ContentViewType.NAMechanical).columns).toContain(
        <any>'laborUnit'
      );
    });

    it('should disable get prices button if no row selected from the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(emit).toEqual(true);
    });

    it('should not disable get prices button if there is a row selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(emit).toEqual(false);
    });

    it('should disable get prices button if all the selected items are custom items in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1, catalog: 'Custom' }],
      });

      expect(emit).toEqual(true);
    });

    it('should enable get prices button if atleast one non custom item selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1 }, { id: 1, catalog: 'Custom' }],
      });

      expect(emit).toEqual(false);
    });

    it('should show disabled tooltip text of get prices button if no row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.selectToGetPrice');
    });

    it('should show disabled tooltip text of get prices button if only custom items are selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1, catalog: 'Custom' }],
      });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.selectToGetPrice');
    });

    it('should show enabled tooltip text of get prices button if there is atleast one non custom item row selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1 }, { id: 2, catalog: 'Custom' }],
      });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.getPrice');
    });

    it('should show enabled tooltip text of get prices button if there is a row selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.getPrice');
    });

    describe('Item Clicked', () => {
      it('should show a page overlayed spinner while clicking get prices button', () => {
        getPricesToolbarItem.itemClicked({});
        fixture.detectChanges();

        const busyDirective = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busyDirective.mepSpinner).toBeTruthy();
        expect(busyDirective.mepSpinnerPosition).toBe('centre');
        expect(busyDirective.mepSpinnerSize).toBe('large');
      });

      describe('Pricing Item Mapping', () => {
        [
          {
            item: {
              id: ['1', '2'],
              itemDescription: 'description',
            },
            expected: { itemDescription: 'description' },
          },
          {
            item: { id: ['1', '2'], quantity: 10 },
            expected: { quantity: 10 },
          },
          {
            item: { id: ['1', '2'], sizeString: '1x1x1' },
            expected: { size: '1x1x1' },
          },
          {
            item: { id: ['1', '2'], priceTotal: 200 },
            expected: { budget: 200 },
          },
          {
            item: { id: ['1', '2'], priceQuantity: 1 },
            expected: { uom: 1 },
          },
        ].forEach((testCase) => {
          it(`should map item property '${testCase.item[0]}' when publishing`, () => {
            const stateService = TestBed.inject(StateService);
            spyOn(stateService, 'publishItemsForDistributorPricing').withArgs(
              jasmine.anything(),
              jasmine.anything(),
              jasmine.arrayContaining([jasmine.objectContaining<PricingItem>(testCase.expected)])
            );
            fixture.componentInstance.ngOnInit();
            fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [testCase.item] });

            // Act
            getPricesToolbarItem.itemClicked({});

            expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
          });
        });

        [
          {
            item: { id: ['1', '2'], itemId: 'bd-001', catalog: Catalog.BuildingData },
            expected: { componentInstanceIds: ['1', '2'], identifier: 'bd-001', source: IdentifierSource.BUILDINGDATA },
          },
          {
            item: { id: ['3', '4'], itemId: 'luckins-001', catalog: Catalog.Luckins },
            expected: { componentInstanceIds: ['3', '4'], identifier: 'luckins-001', source: IdentifierSource.TOPAZID },
          },
          {
            item: {
              id: ['5', '6'],
              itemId: 'topaz-001',
              catalog: Catalog.TopazNaElectrical,
            },
            expected: { componentInstanceIds: ['5', '6'], identifier: 'topaz-001', source: IdentifierSource.TOPAZID },
          },
          {
            item: { id: ['7', '8'], itemId: 'upccode-1', catalog: Catalog.UpcCode },
            expected: { componentInstanceIds: ['7', '8'], identifier: 'upccode-1', source: IdentifierSource.UPCCODE },
          },
          {
            item: {
              id: ['9', '10'],
              itemId: 'assembly-001',
              catalog: Catalog.Assemblies,
            },
            expected: {
              componentInstanceIds: ['9', '10'],
              identifier: 'assembly-001',
              source: IdentifierSource.TOPAZID,
            },
          },
        ].forEach((testCase) => {
          it(`should map the correct identifier and source properties based on the catalog item originated'${testCase.item.catalog}' when publishing`, () => {
            const stateService = TestBed.inject(StateService);
            spyOn(stateService, 'publishItemsForDistributorPricing').withArgs(
              jasmine.anything(),
              jasmine.anything(),
              jasmine.arrayContaining([
                jasmine.objectContaining({
                  identifier: testCase.expected.identifier,
                  source: testCase.expected.source,
                }),
              ])
            );
            fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [testCase.item] });

            // Act
            getPricesToolbarItem.itemClicked({});

            expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
          });
        });

        it(`custom items should be omitted from publishing for distributor pricing`, () => {
          const stateService = TestBed.inject(StateService);
          spyOn(stateService, 'publishItemsForDistributorPricing');
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.Custom },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
            jasmine.anything(),
            jasmine.anything(),
            [
              jasmine.objectContaining({
                identifier: 'item-id1',
              }),
            ]
          );
          expect(stateService.publishItemsForDistributorPricing).not.toHaveBeenCalledWith(
            jasmine.anything(),
            jasmine.anything(),
            [
              jasmine.objectContaining({
                identifier: 'item-id2',
              }),
            ]
          );
        });

        it(`should default the the identifier and source for items that originate from an unmapped catalog`, () => {
          const stateService = TestBed.inject(StateService);
          spyOn(stateService, 'publishItemsForDistributorPricing').withArgs(
            jasmine.anything(),
            jasmine.anything(),
            jasmine.arrayContaining([
              jasmine.objectContaining({
                identifier: 'item-id',
                source: IdentifierSource.TOPAZID,
              }),
            ])
          );
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [{ id: ['1'], itemId: 'item-id', catalog: Catalog.ItemLibrary }],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
        });

        it('should publish selected items for distributor pricing while clicking get prices button', () => {
          const stateService = TestBed.inject(StateService);
          spyOn(stateService, 'publishItemsForDistributorPricing');
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              {
                id: ['1'],
                itemId: '1',
                itemDescription: 'Description 1',
                quantity: 10,
                sizeString: '1x1',
                catalog: Catalog.BuildingData,
                priceTotal: 100,
              },
            ],
          });

          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
            'mep',
            'estimate-id-1',
            jasmine.anything()
          );
        });
      });
    });

    it('should not show busy spinner if publish items for distributor pricing is success', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = of(true);
      getPricesToolbarItem.itemClicked({});
      fixture.detectChanges();

      const busyDirective = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busyDirective.mepSpinner).toBeFalsy();
    });

    it('should navigate to pricing screen if publish items for distributor pricing is success', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = of(true);
      getPricesToolbarItem.itemClicked({});

      expect(router.navigate).toHaveBeenCalledWith(['/summary/pricing']);
    });

    it('should not show busy spinner if publish items for distributor pricing is failure', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = of(true);
      getPricesToolbarItem.itemClicked({});

      expect(fixture.componentInstance.isBusy).toBeFalsy();
    });

    it('should show error toast if publish items for distributor pricing is failure', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('newSummary.pricing.getPriceRequestFailedMessage')
        .and.returnValue('error');
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = of(true);
      getPricesToolbarItem.itemClicked({});

      expect(toastService.error).toHaveBeenCalledWith('error');
    });

    [true, false].forEach((isSupplierPricingNAMechEnabled) => {
      it(`should ${
        isSupplierPricingNAMechEnabled ? '' : 'not'
      } show get prices button for mechanical estimate if na mech supplier pricing is ${
        isSupplierPricingNAMechEnabled ? 'enabled' : 'disabled'
      }`, () => {
        let isGetPriceButtonHidden: boolean;
        getPricesToolbarItem.hideItem$.subscribe((result) => (isGetPriceButtonHidden = result));
        supplierPricingNAMechEnabledSubject.next(isSupplierPricingNAMechEnabled);
        contentViewTypeSubject.next(ContentViewType.NAMechanical);

        expect(isGetPriceButtonHidden).toEqual(!isSupplierPricingNAMechEnabled);
      });
    });
  });

  describe('Send For Quote', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let sendQuoteToolbarItem: MEPToolbarItem;
    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<SessionToken>{ name: 'name', email: 'test@example.com' });
      fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      sendQuoteToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-send-for-quote'
      );
    });

    it('should disable send for quote button if no row selected from the grid', () => {
      let emit: boolean;
      sendQuoteToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(emit).toEqual(true);
    });

    it('should not disable send for quote button if there is a row selected in the grid', () => {
      let emit: boolean;
      sendQuoteToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(emit).toEqual(false);
    });

    describe('Item Clicked', () => {
      beforeEach(() => {
        fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: ['1', '2'] }] });
        sendQuoteToolbarItem.itemClicked({});
        fixture.detectChanges();
      });

      it('should show send for quote panel popup', () => {
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        expect(sendQuoteComponent.showSendQuotePanel).toBeTruthy();
      });

      it('should initialize new quote model', () => {
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        expect(sendQuoteComponent.sendQuoteModel).toEqual(<MantaEmailRequestModel>{
          subject: '',
          fromName: 'name',
          fromAddress: 'test@example.com',
          vendors: [{ vendorName: '', vendorEmail: '' }],
          htmlContent: null,
          attachments: [],
        });
      });

      it('should hide quote panel when quote panel close button click', () => {
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);
        sendQuoteComponent.closeSendQuotePanel.emit({});
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.directive(SendQuoteComponent))).toBeNull();
      });

      it('should emit event while contacts panel form changed', () => {
        spyOn(fixture.componentInstance.quoteContactFormChanged, 'emit');
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);
        sendQuoteComponent.contactsPanelFormChanged.emit({});

        expect(fixture.componentInstance.quoteContactFormChanged.emit).toHaveBeenCalledWith({});
      });

      describe('Create and send quote', () => {
        beforeEach(() => {
          const stateService = TestBed.inject(StateService);
          stateService.selectedCustomer$ = of(<Customer>{ accountName: 'Account Name' });
          stateService.selectedEstimate$ = of(<Estimate>{
            dueDate: new Date(1970, 1, 1),
            id: 'estimate-id-1',
            name: 'estimate-name-1',
            estimateid: 'estimate-id-id-1',
          });
        });
        it('should reload grid after create and send quote is success', () => {
          const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
          spyOn(estimateLineItemSummaryService, 'createAndSendQuote')
            .withArgs(<QuoteCreateRequestModel>{
              attachments: [],
              customerName: 'Account Name',
              isSplitPriceLabourUnitEnabled: true,
              dueDate: new Date(1970, 1, 1),
              estimateId: 'estimate-id-1',
              estimateLineItemIds: ['1', '2'],
              estimateName: 'estimate-name-1',
              estimateNumber: 'estimate-id-id-1',
              fromAddress: 'From Address',
              fromName: 'From Name',
              htmlContent: 'Html Content',
              quoteName: 'quote 1',
              suppliers: [
                {
                  supplierName: 'supplier 1',
                  supplierEmail: 'test1@example.com',
                },
              ],
            })
            .and.returnValue(of(''));
          const toastService = TestBed.inject(ToastService);
          spyOn(toastService, 'success');
          const translocoService = TestBed.inject(TranslocoService);
          spyOn(translocoService, 'translate')
            .withArgs('newSummary.sendQuote.quoteRequestSuccessMessage')
            .and.returnValue('success');
          fixture.componentInstance.mepGrid = <any>{
            dxGrid: {
              instance: {
                refresh: jasmine.createSpy('refresh'),
              },
            },
          };

          const sendQuoteComponent = fixture.debugElement
            .query(By.directive(SendQuoteComponent))
            .injector.get(SendQuoteComponent);
          sendQuoteComponent.sendQuotePanel.emit({
            attachments: [],
            fromAddress: 'From Address',
            fromName: 'From Name',
            htmlContent: 'Html Content',
            subject: 'quote 1',
            vendors: [{ vendorName: 'supplier 1', vendorEmail: 'test1@example.com' }],
          });

          expect(toastService.success).toHaveBeenCalledWith('success');
          expect(fixture.componentInstance.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        });

        it('should show error message after create and send quote is failure', () => {
          const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
          spyOn(estimateLineItemSummaryService, 'createAndSendQuote')
            .withArgs(<QuoteCreateRequestModel>{
              attachments: [],
              customerName: 'Account Name',
              isSplitPriceLabourUnitEnabled: true,
              dueDate: new Date(1970, 1, 1),
              estimateId: 'estimate-id-1',
              estimateLineItemIds: ['1', '2'],
              estimateName: 'estimate-name-1',
              estimateNumber: 'estimate-id-id-1',
              fromAddress: 'From Address',
              fromName: 'From Name',
              htmlContent: 'Html Content',
              quoteName: 'quote 1',
              suppliers: [
                {
                  supplierName: 'supplier 1',
                  supplierEmail: 'test1@example.com',
                },
              ],
            })
            .and.returnValue(throwError('error'));
          const toastService = TestBed.inject(ToastService);
          spyOn(toastService, 'error');
          const translocoService = TestBed.inject(TranslocoService);
          spyOn(translocoService, 'translate')
            .withArgs('newSummary.sendQuote.quoteRequestFailedMessage')
            .and.returnValue('error');
          fixture.componentInstance.mepGrid = <any>{
            dxGrid: {
              instance: {
                refresh: jasmine.createSpy('refresh'),
              },
            },
          };

          const sendQuoteComponent = fixture.debugElement
            .query(By.directive(SendQuoteComponent))
            .injector.get(SendQuoteComponent);
          sendQuoteComponent.sendQuotePanel.emit({
            attachments: [],
            fromAddress: 'From Address',
            fromName: 'From Name',
            htmlContent: 'Html Content',
            subject: 'quote 1',
            vendors: [{ vendorName: 'supplier 1', vendorEmail: 'test1@example.com' }],
          });

          expect(toastService.error).toHaveBeenCalledWith('error');
        });
      });
    });
  });

  describe('Send To Procurement', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let sendToProcurementToolbarItem: MEPToolbarItem;
    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<SessionToken>{ name: 'name', email: 'test@example.com' });
      fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      sendToProcurementToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-send-to-procurement'
      );
    });

    it('should disable send to procurement button if any rows are selected from the grid', () => {
      let emit: boolean;
      sendToProcurementToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(emit).toEqual(true);
    });

    it('should not disable send to procurement button if no rows are selected in the grid', () => {
      let emit: boolean;
      sendToProcurementToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(emit).toEqual(false);
    });

    it('should handle item click', () => {
      fixture.componentInstance.onSendToProcurementClicked = jasmine.createSpy('onSendToProcurementClicked');
      sendToProcurementToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onSendToProcurementClicked).toHaveBeenCalled();
    });
  });

  describe('Notifications', () => {
    it('should not show the notifications toolbar button if there are no notifications', () => {
      const notificationChangeSubject = new BehaviorSubject([]);
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = notificationChangeSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const notificationsToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-toolbar-item'
      );
      let emit: boolean;
      notificationsToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(true);
    });

    it('should show the notifications toolbar button if there are any notifications', () => {
      const notificationChangeSubject = new BehaviorSubject([]);
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = notificationChangeSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      notificationChangeSubject.next([{}]);
      fixture.detectChanges();

      const notificationsToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-toolbar-item'
      );
      let emit: boolean;
      notificationsToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(false);
    });

    it('should not show the notifications toolbar on load', () => {
      const notificationChangeSubject = new Subject<any[]>();
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = notificationChangeSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      let emit: boolean;
      fixture.componentInstance.hideNotifications$.subscribe((result) => (emit = result));
      expect(emit).toEqual(true);
    });

    it('should not show the clear notifications filter toolbar button if there are no notification filtered applied', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const notificationsFilteredToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-filter-applied-toolbar-item'
      );
      let emit: boolean;
      notificationsFilteredToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(true);
    });

    it('should show the clear notifications filter toolbar button if there are filtered missing labor items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(true);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const notificationsFilteredToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-filter-applied-toolbar-item'
      );
      let emit: boolean;
      notificationsFilteredToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(false);
    });

    it('should show the clear notifications filter toolbar button if there are filtered missing price items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(true);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const notificationsFilteredToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-filter-applied-toolbar-item'
      );
      let emit: boolean;
      notificationsFilteredToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(false);
    });

    it('should show the clear notifications filter toolbar button if there are filtered price update items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(true);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const notificationsFilteredToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'summary-notifications-filter-applied-toolbar-item'
      );
      let emit: boolean;
      notificationsFilteredToolbarItem.hideItem$.subscribe((result) => (emit = result));

      expect(emit).toEqual(false);
    });

    it('clearNotificationsFilter should clear the notifications', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const summaryFacade = TestBed.inject(SummaryFacade);
      const clearNotificationsFilterSpy = spyOn(summaryFacade, 'clearNotificationsFilter');

      component.clearNotificationsFilter();
      expect(clearNotificationsFilterSpy).toHaveBeenCalled();
    });
  });

  describe('Grouping Selection Changed', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let component: SummaryGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(SummaryGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          option() {},
          columnOption: jasmine.createSpy('columnOption'),
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getVisibleColumns() {},
        },
      };
    });
    it('should set group keys on datasource request options', () => {
      spyOn(component.mepGrid.dxGrid.instance, 'option')
        .withArgs('editing' as any)
        .and.returnValue({ allowUpdating: false } as any);

      spyOn(component.mepGrid.dxGrid.instance, 'getVisibleColumns').and.returnValue(<any>[]);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.grouping.onGroupingSelectionChanged(['itemType']);

      expect(component.requestOptions.groupKeys).toEqual(['itemType']);
    });

    it('should not edit the cell when grouping applied', () => {
      const editing = { allowUpdating: true };
      spyOn(component.mepGrid.dxGrid.instance, 'option')
        .withArgs('editing' as any)
        .and.returnValue(<any>editing);
      spyOn(component.mepGrid.dxGrid.instance, 'getVisibleColumns').and.returnValue(<any>[
        { dataField: 'itemType', allowEditing: true },
        { dataField: 'itemDescription', allowEditing: false },
      ]);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.grouping.onGroupingSelectionChanged(['itemType']);

      expect(editing.allowUpdating).toBeFalsy();
      expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)).toEqual([
        'itemType',
        'cssClass',
        'read-only-cell',
      ]);
    });

    it('should add readonly styles for editing fields when grouping is applied', () => {
      const editing = { allowUpdating: true };
      spyOn(component.mepGrid.dxGrid.instance, 'option')
        .withArgs('editing' as any)
        .and.returnValue(<any>editing);
      spyOn(component.mepGrid.dxGrid.instance, 'getVisibleColumns').and.returnValue(<any>[
        { dataField: 'itemType', allowEditing: true },
        { dataField: 'itemDescription', allowEditing: false },
      ]);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.grouping.onGroupingSelectionChanged(['itemType']);

      expect(component.mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
      expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)).toEqual([
        'itemType',
        'cssClass',
        'read-only-cell',
      ]);
      expect(component.mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
    });
  });

  describe('exportDataGrid', () => {
    [true, false].forEach((areSelectedRows) => {
      it('should download the priced items report', fakeAsync(() => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.mepGrid.dxGrid = <any>{ instance: {}, remoteOperations: { filtering: true } };

        const saveAsSpy = spyOn(component.fileSaver, 'saveAs');
        const exportDataGridSpy = spyOn(component.excelExporter, 'exportDataGrid').and.returnValue(
          Promise.resolve(true)
        );
        component.exportDataGrid(areSelectedRows);
        flush();

        expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
        expect(exportDataGridSpy).toHaveBeenCalledWith(
          jasmine.objectContaining({
            component: component.mepGrid.dxGrid.instance,
            selectedRowsOnly: areSelectedRows,
          })
        );
        expect(saveAsSpy).toHaveBeenCalledTimes(1);
      }));
    });
  });
});
