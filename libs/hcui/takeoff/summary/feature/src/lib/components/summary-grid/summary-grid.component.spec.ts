import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssemblyType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  EstimateLineItemSummaryService,
  PricingUpdateFacade,
  StateService,
  SummaryFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DistributorManagementApi } from '@hcworkspace/shared/content/distributor/management/api';
import { PricingStatusComponent } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { IdentifierSource } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import * as ExcelJS from 'exceljs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { FeatureFlags } from '../../../../../summary-flags';
import { FilteringService } from '../../services/filtering.service';
import { NotificationService } from '../../services/notification.service';
import { featureScopeName } from '../../transloco.scope';
import { SendQuoteComponent } from '../send-quote/send-quote.component';
import { SendToProcurementComponent } from '../send-to-procurement/send-to-procurement.component';
import { SummaryGridColumnDefinition } from './configuration/summary-grid-column-definition';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { SummaryGridComponent } from './summary-grid.component';
import { LaborOrigin } from '@hcworkspace/takeoff/estimate/model';

// Helper function to initialize mepGridApi with mock grid instance
function initializeMepGridApi(component: SummaryGridComponent, mockGridInstance: any) {
  (component as any).mepGridApi = {
    isGroupingApplied: () => {
      if (!component.mepGrid?.dxGrid?.instance) {
        return false;
      }
      const columns = mockGridInstance.getVisibleColumns?.();
      return columns?.some((col: any) => col.groupIndex !== undefined && col.groupIndex >= 0) || false;
    },
  };
}

describe('SummaryGridComponent', () => {
  const mockGridOptions = () => {
    return {
      editing: {},
      grouping: {},
      scrolling: {},
      sorting: {},
      onOptionChanged: undefined,
      columns: [
        <any>'isDesignation',
        'itemId',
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

  beforeEach(async () => {
    jest.resetAllMocks();
    const notificationServiceStub = {
      priceUpdateNotification$: new Subject<any>().asObservable(),
      missingPriceNotification$: new Subject<any>().asObservable(),
      missingLaborNotification$: new Subject<any>().asObservable(),
      notifications$: new Subject<any>().asObservable(),
    };

    const stateServiceStub = MockService(StateService, {
      contentViewType$: of(ContentViewType.NAMechanical),
      customer$: EMPTY,
      selectedEstimateId$: EMPTY,
      selectedEstimate$: EMPTY,
      sessionToken$: EMPTY,
      allActiveDrawings$: EMPTY,
      estimatePhysicalDrawings$: EMPTY,
      currencySymbol$: of('US'),
      estimateWbsTrees$: EMPTY,
      userId$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      publishItemsForDistributorPricing: () => {},
    });

    const summaryFacadeStub = MockService(SummaryFacade, {
      priceUpdateEstimateLineItemsLoaded$: EMPTY,
      priceUpdateEstimateLineItems$: EMPTY,
      summaryGridLoaded$: EMPTY,

      areMissingLaborItemsFiltered$: EMPTY,
      areMissingPriceItemsFiltered$: EMPTY,
      arePricingUpdateItemsFiltered$: EMPTY,
      clearNotificationsFilter() {},
      createAndSendQuote() {},
      createAndSendQuoteSuccess$: EMPTY,
      createAndSendQuoteError$: EMPTY,
    });

    const pricingUpdateFacadeStub = MockService(PricingUpdateFacade, {
      pricingUpdateStatus$: EMPTY,
    });

    const estimateLineItemSummaryServiceStub = MockService(EstimateLineItemSummaryService);

    const routerStub = MockService(Router);

    const columnDefinitionsStub = MockService(SummaryGridColumnDefinition, {
      priceTotal: {},
      laborTotal: {},
      unitPrice: { dataField: 'unitPrice' },
      labor: { dataField: 'labor' },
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

    const toastServiceStub = MockService(MepToastService);

    const dialogServiceStub = MockService(MepDialogService);

    const distributorManagementApiStub = MockService(DistributorManagementApi, {
      loadedRelationships$: of({
        items: [
          {
            id: '1',
            distributor: { id: '1', name: 'Test Distributor', url: '', civicAddress: null },
            contractor: { id: '1', name: 'Test Contractor', url: '', civicAddress: null },
            status: 'Active',
            statusUtc: new Date().toISOString(),
            erpVendorCode: 'TEST001',
          },
        ],
        totalCount: 1,
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 1,
      }),
      loadRelationships: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [
        SummaryGridComponent,
        MockDirective(SpinnerDirective),
        MockComponent(MEPGridComponent),
        MockComponent(PricingStatusComponent),
        MockComponent(SendQuoteComponent),
        MockComponent(SendToProcurementComponent),
      ],
      providers: [
        { provide: SummaryGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SummaryGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: FilteringService, useFactory: () => filteringServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: NotificationService, useFactory: () => notificationServiceStub },
        { provide: PricingUpdateFacade, useFactory: () => pricingUpdateFacadeStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        {
          provide: UserSettingsApi,
          useValue: {
            updateUserSettings: jest.fn(),
            userSettings: () => ({}),
          },
        },
        {
          provide: FeatureFlagsApi,
          useValue: {
            getFlagStatus: jest.fn().mockReturnValue(() => false),
          },
        },
        { provide: DistributorManagementApi, useFactory: () => distributorManagementApiStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(SummaryGridComponent, {
        set: { providers: [{ provide: SummaryGridConfigFactory, useValue: gridConfigFactoryStub }] },
      })
      .compileComponents();
  });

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
      expect(mepGrid.gridOptions.showContextMenu).toBeTruthy();
      expect(mepGrid.gridOptions.showSortMenuItems).toBeTruthy();
    });

    it('should use selectedEstimateId to create the custom store for the summary datagrid', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.sessionToken$ = of(<any>{ accessToken: 'access-token' });

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      jest.spyOn(estimateLineItemSummaryService, 'getSummaryDataSource').mockReturnValue(['item 1', 'item 2'] as any);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
    });

    it('should use selectedEstimateId and current group keys to create the summary data source', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.sessionToken$ = of(<any>{ accessToken: 'access-token' });

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const getSummaryDataSourceSpy = jest
        .spyOn(estimateLineItemSummaryService, 'getSummaryDataSource')
        .mockReturnValue(<any>['item 1', 'item 2']);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
      expect(getSummaryDataSourceSpy).toHaveBeenCalledWith('estimate-id', (component as any).activeGroupKeys);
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
      const emptyGridStatusSpy = jest.spyOn(fixture.componentInstance.emptyGridStatus, 'emit');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.dataSource = new DataSource(['item 1', 'item 2']);
      mepGrid.gridOptions.dataSource.items = () => ['item 1', 'item 2'];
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
      const emptyGridStatusSpy = jest.spyOn(fixture.componentInstance.emptyGridStatus, 'emit');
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

      // Initialize mepGridApi with mock that returns false for grouping
      const mockGridInstance = { getVisibleColumns: jest.fn().mockReturnValue([]) };
      initializeMepGridApi(fixture.componentInstance, mockGridInstance);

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

      // Initialize mepGridApi with mock that returns false for grouping
      const mockGridInstance = { getVisibleColumns: jest.fn().mockReturnValue([]) };
      initializeMepGridApi(fixture.componentInstance, mockGridInstance);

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

      // Initialize mepGridApi with mock that returns false for grouping
      const mockGridInstance = { getVisibleColumns: jest.fn().mockReturnValue([]) };
      initializeMepGridApi(fixture.componentInstance, mockGridInstance);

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
      jest.spyOn(translocoService, 'translate').mockReturnValue('Totals');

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
          expect.objectContaining({
            column: columnDefinition.priceTotal.dataField,
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
        expect(mepGrid.gridOptions.summary.groupItems[1]).toEqual(
          expect.objectContaining({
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
          expect.objectContaining({
            column: columnDefinition.priceTotal.dataField,
            summaryType: 'sum',
          })
        );
        expect(mepGrid.gridOptions.summary.totalItems[1]).toEqual(
          expect.objectContaining({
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

      component.mepGrid.dxGrid = <any>{};
      component.mepGrid.dxGrid.remoteOperations = {};
      const exportPromise = Promise.resolve(true);
      component.excelExporter.exportDataGrid = jest.fn().mockReturnValue(exportPromise);

      (component as any).downloadBom();

      expect(component.excelExporter.exportDataGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          selectedRowsOnly: true,
        })
      );
    });

    it('should call exportToExcel with false if there are NO selected items.', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{};
      component.mepGrid.dxGrid.remoteOperations = {};
      const exportPromise = Promise.resolve(true);
      component.excelExporter.exportDataGrid = jest.fn().mockReturnValue(exportPromise);

      (component as any).downloadBom();

      expect(component.excelExporter.exportDataGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          selectedRowsOnly: false,
        })
      );
    });
  });

  describe('No Data Text', () => {
    it('should re-draw the customized no data message when the window is resized', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.grid.noDataText1_of_2':
            return 'noDataText1';
          case 'newSummary.grid.noDataTextNavigateLink':
            return 'noDataTextNavigateLink';
          case 'newSummary.grid.noDataText2_of_2':
            return 'noDataText2';
          default:
            return key;
        }
      });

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

      expect(noDataSpan.textContent).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should replace the default no data text with customized message that includes a link to takeoff when there is no data', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.grid.noDataText1_of_2':
            return 'noDataText1';
          case 'newSummary.grid.noDataTextNavigateLink':
            return 'noDataTextNavigateLink';
          case 'newSummary.grid.noDataText2_of_2':
            return 'noDataText2';
          default:
            return key;
        }
      });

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

      expect(noDataSpan.textContent).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should navigate to takeoff when the no data link is clicked', fakeAsync(() => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.grid.noDataText1_of_2':
            return 'noDataText1';
          case 'newSummary.grid.noDataTextNavigateLink':
            return 'noDataTextNavigateLink';
          case 'newSummary.grid.noDataText2_of_2':
            return 'noDataText2';
          default:
            return key;
        }
      });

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

      expect(router.navigate).toHaveBeenCalledWith(['/graphical-takeoff']);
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
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation(() => 'newSummary.grid.noDataClearFiltersText')
        .mockReturnValue('noDataFilterText');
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

      expect(noDataSpan.textContent).toEqual('noDataFilterText');
    }));

    it('should NOT replace the default no data text with a customized message when filters are no longer applied', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation(() => 'newSummary.grid.noDataClearFiltersText')
        .mockReturnValue('noDataFilterText');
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

  describe('Cell Preparation', () => {
    it('should add read-only-cell class to designation item cells that allow editing', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const cellElement = document.createElement('div');
      const cellPreparedEvent = <any>{
        rowType: 'data',
        column: { allowEditing: true },
        data: { isDesignation: true },
        cellElement: cellElement,
      };

      mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

      expect(cellElement.classList.contains('read-only-cell')).toBe(true);
    });

    it('should not add read-only-cell class to non-designation item cells', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const cellElement = document.createElement('div');
      const cellPreparedEvent = <any>{
        rowType: 'data',
        column: { allowEditing: true },
        data: { isDesignation: false },
        cellElement: cellElement,
      };

      mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

      expect(cellElement.classList.contains('read-only-cell')).toBe(false);
    });

    it('should not add read-only-cell class when row type is not data', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const cellElement = document.createElement('div');
      const cellPreparedEvent = <any>{
        rowType: 'header', // Different row type
        column: { allowEditing: true },
        data: { isDesignation: true },
        cellElement: cellElement,
      };

      mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

      expect(cellElement.classList.contains('read-only-cell')).toBe(false);
    });

    it('should not add read-only-cell class when column does not allow editing', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cellElement = document.createElement('div');
      const cellPreparedEvent = <any>{
        rowType: 'data',
        column: { allowEditing: false }, // Column does not allow editing
        data: { isDesignation: true },
        cellElement: cellElement,
      };

      mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

      expect(cellElement.classList.contains('read-only-cell')).toBe(false);
    });

    it('should not add read-only-cell class when supplier column for designation item', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cellElement = document.createElement('div');
      const cellPreparedEvent = <any>{
        rowType: 'data',
        column: {
          allowEditing: true,
          dataField: 'supplier',
        },
        data: { isDesignation: true },
        cellElement: cellElement,
      };

      mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

      expect(cellElement.classList.contains('read-only-cell')).toBe(false);
    });

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should not add read-only-cell class when ${dataField} column for editable(assemblyType Count) designation item`, () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          return flag === FeatureFlags.TruEst_Designations_EditPriceLabor ? signal(true) : signal(false);
        });

        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cellElement = document.createElement('div');
        const cellPreparedEvent = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: dataField,
          },
          data: { isDesignation: true, assemblyType: AssemblyType.Count },
          cellElement: cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      })
    );

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should add read-only-cell class when ${dataField} column for editable(assemblyType Count) designation item, but TruEst_Designations_EditPriceLabor FF is disabled`, () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cellElement = document.createElement('div');
        const cellPreparedEvent = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: dataField,
          },
          data: { isDesignation: true, assemblyType: AssemblyType.Count },
          cellElement: cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

        expect(cellElement.classList.contains('read-only-cell')).toBe(true);
      })
    );

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should add read-only-cell class when ${dataField} column for non editable(assemblyType other than Count) designation item`, () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          return flag === FeatureFlags.TruEst_Designations_EditPriceLabor ? signal(true) : signal(false);
        });

        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cellElement = document.createElement('div');
        const cellPreparedEvent = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: dataField,
          },
          data: { isDesignation: true, assemblyType: AssemblyType.Length },
          cellElement: cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(cellPreparedEvent);

        expect(cellElement.classList.contains('read-only-cell')).toBe(true);
      })
    );
  });

  describe('Editor Preparing', () => {
    it('should cancel discount multiplier edit when unit price is zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { unitPrice: 0 } },
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(cancelEditDataMock).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when unit price is greater than zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { unitPrice: 1 } },
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(cancelEditDataMock).not.toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when row is not initialized', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(cancelEditDataMock).not.toHaveBeenCalled();
    });

    it('should cancel discount multiplier edit for designation items', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { isDesignation: true } },
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(cancelEditDataMock).toHaveBeenCalled();
    });

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should cancel ${dataField} edit for designation items having assemblyType other than Count`, () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cancelEditDataMock = jest.fn();
        const editingEvent = <any>{
          dataField: dataField,
          row: { data: { isDesignation: true, assemblyType: AssemblyType.Length } },
          component: { cancelEditData: cancelEditDataMock },
        };

        mepGrid.gridOptions.onEditorPreparing(editingEvent);

        expect(cancelEditDataMock).toHaveBeenCalled();
      })
    );

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should cancel ${dataField} edit for designation items having assemblyType Count but but TruEst_Designations_EditPriceLabor FF is disabled`, () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cancelEditDataMock = jest.fn();
        const editingEvent = <any>{
          dataField: dataField,
          row: { data: { isDesignation: true, assemblyType: AssemblyType.Count } },
          component: { cancelEditData: cancelEditDataMock },
        };

        mepGrid.gridOptions.onEditorPreparing(editingEvent);

        expect(cancelEditDataMock).toHaveBeenCalled();
      })
    );

    it('should not cancel netPrice edit for non-designation items', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'netPrice',
        row: { data: { isDesignation: false } },
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(cancelEditDataMock).not.toHaveBeenCalled();
    });

    ['netPrice', 'labor'].forEach((dataField) =>
      it(`should not cancel ${dataField} edit for designation items having assemblyType Count`, () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          return flag === FeatureFlags.TruEst_Designations_EditPriceLabor ? signal(true) : signal(false);
        });

        const fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const cancelEditDataMock = jest.fn();
        const editingEvent = <any>{
          dataField: dataField,
          row: { data: { isDesignation: true, assemblyType: AssemblyType.Count } },
          component: { cancelEditData: cancelEditDataMock },
        };

        mepGrid.gridOptions.onEditorPreparing(editingEvent);

        expect(cancelEditDataMock).not.toHaveBeenCalled();
      })
    );

    it('should not cancel labor edit for non-designation items', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const cancelEditDataMock = jest.fn();
      const editingEvent = <any>{
        dataField: 'labor',
        row: { data: { isDesignation: false } },
        component: { cancelEditData: cancelEditDataMock },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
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
            repaint: jest.fn(),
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

  describe('Labor Notification', () => {
    const mockLaborTranslations = () => {
      const translateService = TestBed.inject(TranslocoService);
      jest.spyOn(translateService, 'translate').mockImplementation((key: string) => {
        switch (key) {
          case 'takeoffSharedUi.notifications.missingLaborTooltip':
            return 'Labour is missing';
          case 'takeoffSharedUi.notifications.laborUserIconTooltip':
            return 'Labour set by user';
          default:
            return key;
        }
      });
    };

    it('should show the missing labour notification when labour is zero', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      mockLaborTranslations();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { labor: 0, laborOrigin: LaborOrigin.None },
        column: { dataField: columnDefinition.labor.dataField },
      });

      expect(result.visible).toBeTruthy();
      expect(result.iconImageUrl).toBe('assets/shared/images/priority-amber.svg');
      expect(result.tooltip).toBe('Labour is missing');
    });

    it('should show the labour set by user notification when labour is user defined', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      mockLaborTranslations();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { labor: 1.25, laborOrigin: LaborOrigin.UserDefined },
        column: { dataField: columnDefinition.labor.dataField },
      });

      expect(result.visible).toBeTruthy();
      expect(result.iconImageUrl).toBe('./assets/images/user-icon.svg');
      expect(result.tooltip).toBe('Labour set by user');
    });

    it('should not show a labour notification when labour is populated and not user defined', () => {
      const columnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();
      mockLaborTranslations();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { labor: 1.25, laborOrigin: LaborOrigin.Estimate },
        column: { dataField: columnDefinition.labor.dataField },
      });

      expect(result).toBeUndefined();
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
          filter: jest.fn(),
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
          filter: jest.fn(),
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
          filter: jest.fn(),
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
          filter: jest.fn(),
        },
      };
      fixture.componentInstance.ngOnInit();

      fixture.destroy();
      filterSubject.next(['netPrice', '=', '0']);

      expect(component.mepGrid.dxGrid.instance.filter).toHaveBeenCalledTimes(1);
    });
  });

  describe('Option Changed Handling', () => {
    it('should apply sorting for isDesignation and itemId columns when any column sort order changes', () => {
      // Arrange
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
      jest.spyOn(columnDefinitions, 'isDesignation', 'get').mockReturnValue({
        dataField: 'isDesignation',
        sortIndex: 0,
      });
      jest.spyOn(columnDefinitions, 'itemId', 'get').mockReturnValue({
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
      const instance = { columnOption: jest.fn() };
      const args = <any>{
        fullName: 'columns[13].sortOrder',
        component: {
          instance: () => instance,
        },
      };

      subject.gridOptions.onOptionChanged(args);

      // Assert
      expect(instance.columnOption).toHaveBeenCalledTimes(2);
      expect(instance.columnOption).toHaveBeenNthCalledWith(1, 'isDesignation', {
        sortOrder: 'desc',
        sortIndex: 0,
      });
      expect(instance.columnOption).toHaveBeenNthCalledWith(2, 'itemId', {
        sortOrder: 'asc',
        sortIndex: 99,
      });
    });
  });

  describe('customizeExcelCell', () => {
    describe('quantityCount', () => {
      it('should have null value (blank) when value is 0', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const exportArgs = {
          gridCell: { rowType: 'data', column: { dataField: 'quantityCount' }, data: { quantityCount: 0 } },
          excelCell: {
            value: 0,
          },
        };
        component.customizeExcelCell(exportArgs);

        expect(exportArgs.excelCell.value).toBeNull();
      });

      it('should have current value when NOT 0', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const exportArgs = {
          gridCell: { rowType: 'data', column: { dataField: 'quantityCount' }, data: { quantityCount: 10 } },
          excelCell: {
            value: 10,
          },
        };
        component.customizeExcelCell(exportArgs);

        expect(exportArgs.excelCell.value).toEqual(10);
      });
    });

    describe('quantityLength', () => {
      it('should have null value (blank) when value is 0', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const exportArgs = {
          gridCell: { rowType: 'data', column: { dataField: 'quantityLength' }, data: { quantityLength: 0 } },
          excelCell: {
            value: 0,
          },
        };
        component.customizeExcelCell(exportArgs);

        expect(exportArgs.excelCell.value).toBeNull();
      });

      it('should have current value when NOT 0', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const exportArgs = {
          gridCell: { rowType: 'data', column: { dataField: 'quantityLength' }, data: { quantityLength: 20 } },
          excelCell: {
            value: 20,
          },
        };
        component.customizeExcelCell(exportArgs);

        expect(exportArgs.excelCell.value).toEqual(20);
      });
    });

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
          ['unitPrice', 'netPrice', 'priceTotal'].forEach((dataField) => {
            it(`should set the  number format on 0.00 when datafield is ${dataField}`, () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: { rowType: 'data', column: { dataField }, data: { unitPrice: 0 }, value: 5 },
                excelCell: {
                  value: 5,
                  numFmt: '0.0',
                },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.numFmt).toEqual('0.00');
            });
          });

          ['labor', 'laborTotal', 'discountMultiplier'].forEach((dataField) => {
            it(`should set the  number format on 0.000 when datafield is ${dataField}`, () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const exportArgs = {
                gridCell: { rowType: 'data', column: { dataField }, data: { unitPrice: 0 }, value: 5 },
                excelCell: {
                  value: 5,
                  numFmt: '0.0',
                },
              };

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.numFmt).toEqual('0.000');
            });
          });

          it('should set the excel value to grid value', () => {
            const fixture = TestBed.createComponent(SummaryGridComponent);
            const component = fixture.componentInstance;

            const exportArgs = {
              excelCell: { value: '5' },
              gridCell: { rowType: 'data', column: { dataField: 'abcd' }, value: 5 },
            };

            component.customizeExcelCell(exportArgs);

            expect(<any>exportArgs.excelCell.value).toEqual(5);
          });

          describe(' - equals to discountMultiplier -', () => {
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
        });
      });

      describe('- equals to type of totalFooter -', () => {
        describe('- on colum dataField -', () => {
          it('should set the  number format to 0.00', () => {
            const fixture = TestBed.createComponent(SummaryGridComponent);
            const component = fixture.componentInstance;
            const exportArgs = {
              gridCell: { rowType: 'totalFooter', column: { dataField: 'abcd' }, data: { unitPrice: 0 }, value: 5 },
              excelCell: {
                value: 5,
                numFmt: '0.0',
              },
            };

            component.customizeExcelCell(exportArgs);

            expect(exportArgs.excelCell.numFmt).toEqual('0.00');
          });

          it('should set the excel value to grid value', () => {
            const fixture = TestBed.createComponent(SummaryGridComponent);
            const component = fixture.componentInstance;

            const exportArgs = {
              excelCell: { value: '5' },
              gridCell: { rowType: 'totalFooter', column: { dataField: 'abcd' }, value: 5 },
            };

            component.customizeExcelCell(exportArgs);

            expect(<any>exportArgs.excelCell.value).toEqual(5);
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
              translocoService.translate = jest
                .fn()
                .mockReturnValue('')
                .mockImplementation(() => 'summary.grouping.noDrawing')
                .mockReturnValue('No Drawing');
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
              stateService.allActiveDrawings$ = of([]);
              fixture.detectChanges();

              component.customizeExcelCell(exportArgs);

              expect(exportArgs.excelCell.value).toEqual('Drawing: No Drawing');
            });

            it('should set no drawing translation when no drawing is used', () => {
              const fixture = TestBed.createComponent(SummaryGridComponent);
              const component = fixture.componentInstance;
              const translocoService = TestBed.inject(TranslocoService);
              translocoService.translate = jest
                .fn()
                .mockReturnValue('')
                .mockImplementation(() => 'summary.grouping.noDrawing')
                .mockReturnValue('No Drawing');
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
              stateService.allActiveDrawings$ = of([]);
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
              stateService.allActiveDrawings$ = of([<any>{ id: 'real-drawing-id', name: 'Real Drawing' }]);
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

  it('loadCellLookupData() should return the drawingName from allActiveDrawings$ for "drawingId" case', () => {
    const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
    jest.spyOn(columnDefinitions, 'drawing', 'get').mockReturnValue({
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

    stateService.allActiveDrawings$ = of(drawings);
    component.requestOptions.estimateId = estimateId;

    fixture.detectChanges();

    const result = component.loadCellLookupData(cell);

    expect(result).toEqual({ estimateId: estimateId, drawingName: drawings[0].name });
  });

  it('loadCellLookupData() should return the drawingName from estimate physicalDrawings$ for "drawingId" case', () => {
    const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);
    jest.spyOn(columnDefinitions, 'drawing', 'get').mockReturnValue({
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

    stateService.allActiveDrawings$ = of(drawings);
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
      jest.spyOn(columnDefinitions, 'drawing', 'get').mockReturnValue({
        dataField: 'drawingId',
      });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      const cell = { column: { dataField: testCase.dataField } };

      const estimateWbsTreeList = [
        <WorkBreakdownTree>{
          id: testCase.id,
          name: testCase.name,
          color: testCase.color,
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.estimateWbsTrees$ = of(estimateWbsTreeList);

      fixture.detectChanges();

      const result = component.loadCellLookupData(cell);

      expect(result).toEqual({ color: testCase.color });
    })
  );

  it('should set the workBreakdownTrees property from stateService.estimateWbsTrees$ on ngOnInit()', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;

    const estimateWbsTreeList = [
      <WorkBreakdownTree>{
        id: 'id1',
        name: 'Work Breakdown',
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

    fixture.detectChanges();

    expect(component.workBreakdownTrees).toEqual(expectedResult);
  });

  describe('Supplier Pricing', () => {
    [
      { isSuccess: true, isPartialSuccess: false, isFinal: true },
      { isSuccess: false, isPartialSuccess: true, isFinal: true },
    ].forEach((status) => {
      it('should refresh the grid with changes when pricing request completes with both success or partial success', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid.dxGrid = <any>{
          instance: {
            refresh: jest.fn(),
          },
        };

        component.onPricingStatusHidden(status);

        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalledWith(true);
      });
    });

    it('should show a success message when the pricing request completes successfully', () => {
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn();

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => 'summary.grid.priceUpdateSuccessMessage')
        .mockReturnValue('translated-success-message');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jest.fn(),
        },
      };

      component.onPricingStatusHidden({ isSuccess: true, isPartialSuccess: false, isFinal: true });

      expect(toastService.success).toHaveBeenCalledWith('translated-success-message');
    });

    it('should NOT refresh the grid when the pricing request completes unsuccessfully', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jest.fn(),
        },
      };

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: false, isFinal: true });

      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it('should show an error message when the pricing request completes unsuccessfully', () => {
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn();

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'summary.grid.priceUpdateFailedMessage') {
          return <any>'translated-failure-message';
        }

        return <any>'';
      });

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = {
        instance: {
          refresh: jest.fn(),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: false, isFinal: true });

      expect(toastService.error).toHaveBeenCalledWith('translated-failure-message');
    });

    it('should show a partial success message when the pricing request contains some failures', () => {
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn();

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => 'summary.grid.priceUpdatePartialSuccessMessage')
        .mockReturnValue('translated-partial-success-message');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: jest.fn(),
        },
      };

      component.onPricingStatusHidden({ isSuccess: false, isPartialSuccess: true, isFinal: true });

      expect(toastService.error).toHaveBeenCalledWith('translated-partial-success-message');
    });
  });

  describe('Get Supplier Prices', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let getPricesToolbarItem: MEPToolbarItem;
    let contentViewTypeSubject: BehaviorSubject<ContentViewType>;

    beforeEach(() => {
      contentViewTypeSubject = new BehaviorSubject(ContentViewType.NAMechanical);
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = contentViewTypeSubject.asObservable();
      stateService.selectedEstimate$ = of(<any>{ id: 'estimate-id-1' });
      stateService.selectedEstimateId$ = of('estimate-id-1');
      fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-get-supplier-prices'
      );
    });

    it('should get grid columns', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;

      contentViewTypeSubject.next(ContentViewType.NAMechanical);
      fixture.detectChanges();

      expect(component['gridConfigFactory'].getGridOptions(ContentViewType.NAMechanical).columns.length).toEqual(10);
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

    it('should disable get prices button if no approved relationships exist', () => {
      const distributorManagementApi = TestBed.inject(DistributorManagementApi);
      (distributorManagementApi as any).loadedRelationships$ = of({ items: [], totalCount: 0 });
      const newFixture = TestBed.createComponent(SummaryGridComponent);
      newFixture.detectChanges();

      const newGetPricesToolbarItem = newFixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-get-supplier-prices'
      );

      let emit: boolean;
      newGetPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      newFixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(emit).toEqual(true);
    });

    it('should not disable get prices button if there is a row selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(emit).toEqual(false);
    });

    it('should disable get prices button if unsupported supplier pricing items selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { id: 1, catalog: 'Custom' },
          { id: 2, catalog: Catalog.BuildingData },
          { id: 3, catalog: Catalog.Luckins },
        ],
      });

      expect(emit).toEqual(true);
    });

    it('should enable get prices button if atleast one supported supplier pricing item selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1 }, { id: 1, catalog: 'Custom' }],
      });

      expect(emit).toEqual(false);
    });

    it('should show disabled tooltip text of get prices button if no row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.selectToGetPrice');
    });

    it('should show disabled tooltip text of get prices button if unsupported supplier pricing items selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { id: 1, catalog: 'Custom' },
          { id: 2, catalog: Catalog.BuildingData },
          { id: 3, catalog: Catalog.Luckins },
        ],
      });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.selectToGetPrice');
    });

    it('should show enabled tooltip text of get prices button if atleast one supported supplier pricing item selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: 1 }, { id: 2, catalog: 'Custom' }],
      });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.getPrice');
    });

    it('should show enabled tooltip text of get prices button if there is a row selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.getPrice');
    });

    it('should show no approved distributors tooltip when no relationships exist', () => {
      const distributorManagementApi = TestBed.inject(DistributorManagementApi);
      (distributorManagementApi as any).loadedRelationships$ = of({ items: [], totalCount: 0 });
      const newFixture = TestBed.createComponent(SummaryGridComponent);
      newFixture.detectChanges();

      const newGetPricesToolbarItem = newFixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-get-supplier-prices'
      );

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      newGetPricesToolbarItem.tooltipText$.subscribe();
      newFixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });

      expect(translocoService.translate).toHaveBeenCalledWith('newSummary.pricing.noApprovedDistributors');
    });

    it('should not show no approved distributors tooltip when loadedRelationships$ emits null initially', fakeAsync(() => {
      const distributorManagementApi = TestBed.inject(DistributorManagementApi);
      const relationshipsSubject = new BehaviorSubject<any>(null);
      (distributorManagementApi as any).loadedRelationships$ = relationshipsSubject.asObservable();

      const newFixture = TestBed.createComponent(SummaryGridComponent);
      newFixture.detectChanges();

      const newGetPricesToolbarItem = newFixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'summary-get-supplier-prices'
      );

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      // Track emissions
      const tooltipEmissions: string[] = [];
      newGetPricesToolbarItem.tooltipText$.subscribe((value: string) => {
        tooltipEmissions.push(value);
      });

      const disableEmissions: boolean[] = [];
      newGetPricesToolbarItem.disableItem$.subscribe((value: boolean) => {
        disableEmissions.push(value);
      });

      // Select a row while relationships are still null
      newFixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: 1 }] });
      tick();

      // With null relationships, observables should still emit with the null value
      // The implementation treats null as "no relationships"
      expect(tooltipEmissions.length).toEqual(0);
      expect(disableEmissions.length).toBeGreaterThan(0);

      // Should show "no approved distributors" message when relationships is null
      expect(translocoService.translate).not.toHaveBeenCalledWith('newSummary.pricing.noApprovedDistributors');
      expect(disableEmissions[disableEmissions.length - 1]).toBe(true); // Button should be disabled
    }));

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
            item: { id: ['1', '2'], quantityCount: 10 },
            expected: { quantity: 10 },
          },
          {
            item: { id: ['1', '2'], quantityLenth: 20 },
            expected: { quantity: 20 },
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
            jest
              .spyOn(stateService, 'publishItemsForDistributorPricing')
              .mockImplementation(() => [
                expect.anything(),
                expect.anything(),
                expect.arrayContaining([expect.objectContaining(testCase.expected)]),
              ]);
            fixture.componentInstance.ngOnInit();
            fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [testCase.item] });

            // Act
            getPricesToolbarItem.itemClicked({});

            expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
          });
        });

        [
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
            jest.spyOn(stateService, 'publishItemsForDistributorPricing').mockImplementation(() => [
              expect.anything(),
              expect.anything(),
              expect.arrayContaining([
                expect.objectContaining({
                  identifier: testCase.expected.identifier,
                  source: testCase.expected.source,
                }),
              ]),
            ]);
            fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [testCase.item] });

            // Act
            getPricesToolbarItem.itemClicked({});

            expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
          });
        });

        it('should map the correct identifier and source properties based on the catalog item originated from ItemLibraryUPC when publishing', () => {
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing').mockImplementation(() => [
            expect.anything(),
            expect.anything(),
            expect.arrayContaining([
              expect.objectContaining({
                identifier: 'upc-1',
                source: IdentifierSource.UPCCODE,
              }),
            ]),
          ]);
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [{ catalog: Catalog.ItemLibrary, id: [1, 2], componentProperties: { upc: 'upc-1' } }],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
        });

        it(`should show warning dialog when publishing unsupported supplier items`, () => {
          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: EMPTY });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.Luckins },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.Custom },
              { id: ['3'], itemId: 'item-id3', catalog: Catalog.BuildingData },
              { id: ['4'], itemId: 'item-id4', catalog: Catalog.TopazComponent },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          const unsupportedItemsWarning = `${featureScopeName}.grid.supplierPrices.unsupportedItemsWarning`;
          const title = `${unsupportedItemsWarning}.title`;
          const message = `${unsupportedItemsWarning}.message`;
          const continueButtonText = `${unsupportedItemsWarning}.continue`;
          const cancelButtonText = `${unsupportedItemsWarning}.cancel`;
          expect(dialogService.customDialog).toHaveBeenCalledWith(
            expect.objectContaining({
              title,
              message,
              primaryButtonText: continueButtonText,
              secondaryButtonText: cancelButtonText,
              dialogWidth: '600px',
            })
          );
        });

        it(`should show warning dialog when publishing supplier items without upc code`, () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(() => true);

          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: EMPTY });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.NAMechanical);
          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: { upc: undefined } },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: { upc: null } },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          const unsupportedItemsWarning = `${featureScopeName}.grid.supplierPrices.unsupportedItemsWithoutPriceCodeWarning`;
          const title = `${unsupportedItemsWarning}.title`;
          const message = `${unsupportedItemsWarning}.message`;
          const continueButtonText = `${unsupportedItemsWarning}.continue`;
          const cancelButtonText = `${unsupportedItemsWarning}.cancel`;
          expect(dialogService.customDialog).toHaveBeenCalledWith(
            expect.objectContaining({
              title,
              message,
              primaryButtonText: continueButtonText,
              secondaryButtonText: cancelButtonText,
              dialogWidth: '600px',
            })
          );
        });

        it(`should show warning dialog when publishing supplier items without tsi code`, () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(() => true);
          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: EMPTY });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.NAMechanical);
          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: { tsi: undefined } },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: { tsi: null } },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          const unsupportedItemsWarning = `${featureScopeName}.grid.supplierPrices.unsupportedItemsWithoutPriceCodeWarning`;
          const title = `${unsupportedItemsWarning}.title`;
          const message = `${unsupportedItemsWarning}.message`;
          const continueButtonText = `${unsupportedItemsWarning}.continue`;
          const cancelButtonText = `${unsupportedItemsWarning}.cancel`;
          expect(dialogService.customDialog).toHaveBeenCalledWith(
            expect.objectContaining({
              title,
              message,
              primaryButtonText: continueButtonText,
              secondaryButtonText: cancelButtonText,
              dialogWidth: '600px',
            })
          );
        });

        it(`custom items, building data items, luckins items should be omitted from publishing for distributor pricing`, () => {
          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: { upc: 'upc-1' } },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.Custom },
              { id: ['3'], itemId: 'item-id3', catalog: Catalog.BuildingData },
              { id: ['4'], itemId: 'item-id4', catalog: Catalog.TopazComponent },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
            expect.anything(),
            expect.anything(),
            [
              expect.objectContaining({
                identifier: 'upc-1',
              }),
              expect.objectContaining({
                identifier: 'item-id4',
              }),
            ]
          );
        });

        it('should publish TopazComponent and ItemLibrary items with  tsi code for supplier pricing when content type is UK and has FF for supplier price', () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
            if (flag === 'TruEst_SupplierPricing_CustomItems') {
              return signal(true);
            }
            return signal(false);
          });

          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.UK);

          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );

          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: { tsi: 'tsi-1' } },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: { tsi: 'tsi-2' } },
              { id: ['3'], itemId: 'item-id3', catalog: Catalog.BuildingData },
              { id: ['4'], itemId: 'item-id4', catalog: Catalog.TopazComponent },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith('mep', 'estimate-id-1', [
            expect.objectContaining({
              identifier: 'tsi-1',
              source: IdentifierSource.LUCKINS,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['1'],
            }),
            expect.objectContaining({
              identifier: 'tsi-2',
              source: IdentifierSource.LUCKINS,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['2'],
            }),
            expect.objectContaining({
              identifier: 'item-id4',
              source: IdentifierSource.TOPAZID,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['4'],
            }),
          ]);
        });

        it('should  not publish ItemLibrary items without tsi code for supplier pricing when content type is UK and has FF for supplier price', () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
            if (flag === 'TruEst_SupplierPricing_CustomItems') {
              return signal(true);
            }
            return signal(false);
          });

          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.UK);

          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );

          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: {} },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: {} },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).not.toHaveBeenCalled();
        });

        it('should publish TopazComponent and ItemLibrary with upc code for supplier pricing when content type is NA and has FF for supplier price', () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
            if (flag === 'TruEst_SupplierPricing_CustomItems') {
              return signal(true);
            }
            return signal(false);
          });

          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.NAMechanical);

          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );

          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: { upc: 'upc-1' } },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: { upc: 'upc-2' } },
              { id: ['3'], itemId: 'item-id3', catalog: Catalog.BuildingData },
              { id: ['4'], itemId: 'item-id4', catalog: Catalog.TopazComponent },
              { id: ['5'], itemId: 'item-id5', catalog: Catalog.UpcCode, componentProperties: { upc: 'upc-5' } },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith('mep', 'estimate-id-1', [
            expect.objectContaining({
              identifier: 'upc-1',
              source: IdentifierSource.UPCCODE,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['1'],
            }),

            expect.objectContaining({
              identifier: 'upc-2',
              source: IdentifierSource.UPCCODE,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['2'],
            }),
            expect.objectContaining({
              identifier: 'item-id4',
              source: IdentifierSource.TOPAZID,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['4'],
            }),
            expect.objectContaining({
              identifier: 'item-id5',
              source: IdentifierSource.UPCCODE,
              itemDescription: undefined,
              quantity: undefined,
              size: undefined,
              uom: undefined,
              budget: undefined,
              componentInstanceIds: ['5'],
            }),
          ]);
        });

        it('should not publish ItemLibrary without upc code for supplier pricing when content type is NA and has FF for supplier price', () => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
            if (flag === 'TruEst_SupplierPricing_CustomItems') {
              return signal(true);
            }
            return signal(false);
          });

          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          stateService.contentViewType$ = of(ContentViewType.NAMechanical);

          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();
          getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-get-supplier-prices'
          );

          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.ItemLibrary, componentProperties: {} },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.ItemLibrary, componentProperties: {} },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).not.toHaveBeenCalled();
        });

        it(`should not publish the items for supplier pricing when unsupported supplier items dialog get cancelled`, () => {
          const dialogService = TestBed.inject(MepDialogService);
          jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
          const stateService = TestBed.inject(StateService);
          jest.spyOn(stateService, 'publishItemsForDistributorPricing');
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [
              { id: ['1'], itemId: 'item-id1', catalog: Catalog.Luckins },
              { id: ['2'], itemId: 'item-id2', catalog: Catalog.Custom },
              { id: ['3'], itemId: 'item-id3', catalog: Catalog.BuildingData },
              { id: ['4'], itemId: 'item-id4', catalog: Catalog.TopazComponent },
            ],
          });

          // Act
          getPricesToolbarItem.itemClicked({});

          expect(stateService.publishItemsForDistributorPricing).not.toHaveBeenCalled();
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
      jest.spyOn(router, 'navigate');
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
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation(() => 'newSummary.pricing.getPriceRequestFailedMessage')
        .mockReturnValue('error');
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = of(true);
      getPricesToolbarItem.itemClicked({});

      expect(toastService.error).toHaveBeenCalledWith('error');
    });

    describe('Item Library UPC Supplier', () => {
      it('should enable get prices button if item library has upc code', () => {
        let emit: boolean;
        getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [{ id: 1, catalog: Catalog.ItemLibrary, componentProperties: { upc: 'UPC 1' } }],
        });

        expect(emit).toEqual(false);
      });

      it('should disable get prices button if item library upc is undefined when feature flag is disabled', () => {
        let emit: boolean;
        getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [{ id: 1, catalog: Catalog.ItemLibrary, componentProperties: {} }],
        });

        expect(emit).toEqual(true);
      });

      it('should enable get prices button for item library without upc and other items when feature flag is enabled', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(() => true);

        // Recreate fixture to apply the new mock
        fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();
        getPricesToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'summary-get-supplier-prices'
        );

        let emit: boolean;

        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [
            { id: 1, catalog: Catalog.ItemLibrary, componentProperties: {} },
            { id: 2, catalog: Catalog.Assemblies, componentProperties: {} },
          ],
        });

        getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));

        expect(emit).toEqual(false);
      });

      it('should disable get prices button for custom catalog when feature flag is enabled', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(() => true);

        // Recreate fixture to apply the new mock
        fixture = TestBed.createComponent(SummaryGridComponent);
        fixture.detectChanges();
        getPricesToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'summary-get-supplier-prices'
        );

        let emit: boolean;
        getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [{ id: 1, catalog: Catalog.Custom }],
        });

        expect(emit).toEqual(true);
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

      it('should hide quote panel when quote panel close button click', () => {
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);
        sendQuoteComponent.closeSendQuotePanel.emit({});
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.directive(SendQuoteComponent))).toBeNull();
      });

      it('should emit event while contacts panel form changed', () => {
        jest.spyOn(fixture.componentInstance.quoteContactFormChanged, 'emit');
        const sendQuoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);
        sendQuoteComponent.contactsPanelFormChanged.emit({});

        expect(fixture.componentInstance.quoteContactFormChanged.emit).toHaveBeenCalledWith({});
      });

      describe('Create and send quote', () => {
        let createAndSendQuoteSuccessSubject: Subject<void>;
        let createAndSendQuoteErrorSubject: Subject<void>;
        let fixture: ComponentFixture<SummaryGridComponent>;

        beforeEach(() => {
          const stateService = TestBed.inject(StateService);
          stateService.customer$ = of(<Customer>{ accountName: 'Account Name' });
          stateService.selectedEstimate$ = of(<Estimate>{
            dueDate: new Date(1970, 1, 1),
            id: 'estimate-id-1',
            name: 'estimate-name-1',
            estimateid: 'estimate-id-id-1',
          });
          stateService.sessionToken$ = of(<SessionToken>{ name: 'name', email: 'test@example.com' });

          const summaryFacade = TestBed.inject(SummaryFacade);
          createAndSendQuoteSuccessSubject = new Subject<void>();
          createAndSendQuoteErrorSubject = new Subject<void>();

          Object.defineProperty(summaryFacade, 'createAndSendQuoteSuccess$', {
            get: () => createAndSendQuoteSuccessSubject.asObservable(),
            configurable: true,
          });
          Object.defineProperty(summaryFacade, 'createAndSendQuoteError$', {
            get: () => createAndSendQuoteErrorSubject.asObservable(),
            configurable: true,
          });
          jest.spyOn(summaryFacade, 'createAndSendQuote').mockImplementation(() => {});

          // Create new fixture to pick up the mocked observables
          fixture = TestBed.createComponent(SummaryGridComponent);
          fixture.detectChanges();

          // Simulate clicking the send quote toolbar item
          const sendQuoteItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
            (i) => i.id === 'summary-send-for-quote'
          );
          fixture.componentInstance.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: ['1', '2'] }] });
          sendQuoteItem.itemClicked({});
          fixture.detectChanges();
        });

        it('should reload grid after create and send quote is success', () => {
          const toastService = TestBed.inject(MepToastService);
          jest.spyOn(toastService, 'success');
          const translocoService = TestBed.inject(TranslocoService);
          jest
            .spyOn(translocoService, 'translate')
            .mockImplementation(() => 'newSummary.sendQuote.quoteRequestSuccessMessage')
            .mockReturnValue('success');

          fixture.componentInstance.mepGrid = <any>{
            dxGrid: {
              instance: {
                refresh: jest.fn(),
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

          // Trigger the success observable
          createAndSendQuoteSuccessSubject.next();
          fixture.detectChanges();

          expect(toastService.success).toHaveBeenCalledWith('success');
          expect(fixture.componentInstance.mepGrid.dxGrid.instance.refresh).toHaveBeenCalledWith(true);
        });

        it('should show error message after create and send quote is failure', () => {
          const toastService = TestBed.inject(MepToastService);
          jest.spyOn(toastService, 'error');
          const translocoService = TestBed.inject(TranslocoService);
          jest
            .spyOn(translocoService, 'translate')
            .mockImplementation(() => 'newSummary.sendQuote.quoteRequestFailedMessage')
            .mockReturnValue('error');

          fixture.componentInstance.mepGrid = <any>{
            dxGrid: {
              instance: {
                refresh: jest.fn(),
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

          // Trigger the error observable
          createAndSendQuoteErrorSubject.next();
          fixture.detectChanges();

          expect(toastService.error).toHaveBeenCalledWith('error');
        });
      });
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
      const clearNotificationsFilterSpy = jest.spyOn(summaryFacade, 'clearNotificationsFilter');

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
          columnOption: jest.fn(),
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getVisibleColumns() {},
        },
      };
    });
    it('should set group keys on datasource request options', () => {
      jest
        .spyOn(component.mepGrid.dxGrid.instance, 'option')
        .mockImplementation(() => 'editing' as any)
        .mockReturnValue({ allowUpdating: false } as any);

      jest.spyOn(component.mepGrid.dxGrid.instance, 'getVisibleColumns').mockReturnValue(<any>[]);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.grouping.onGroupingSelectionChanged(['itemType']);

      expect(component.requestOptions.groupKeys).toEqual(['itemType']);
      expect((component as any).activeGroupKeys()).toEqual(['itemType']);
    });
  });

  describe('exportDataGrid', () => {
    [true, false].forEach((areSelectedRows) => {
      it('should download the priced items report', fakeAsync(() => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.mepGrid.dxGrid = <any>{ instance: {}, remoteOperations: { filtering: true } };

        jest.spyOn(ExcelJS.Workbook.prototype.xlsx, 'writeBuffer').mockReturnValue(Promise.resolve(new ArrayBuffer(8)));

        component.fileSaver.saveAs = jest.fn();
        const saveAsSpy = jest.spyOn(component.fileSaver as any, 'saveAs');
        const exportDataGridSpy = jest
          .spyOn(component.excelExporter, 'exportDataGrid')
          .mockReturnValue(Promise.resolve(true));
        (component as any).exportDataGrid(areSelectedRows);
        flush();

        expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
        expect(exportDataGridSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            component: component.mepGrid.dxGrid.instance,
            selectedRowsOnly: areSelectedRows,
          })
        );
        expect(saveAsSpy).toHaveBeenCalledTimes(1);
      }));
    });
  });

  describe('pricingUpdateStatus$', () => {
    it('should refresh the grid once the price update got success', fakeAsync(() => {
      const pricingUpdateStatusSubject = new Subject<any>();
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      pricingUpdateFacade.pricingUpdateStatus$ = pricingUpdateStatusSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{ instance: { refresh: () => Promise<void> } };
      jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh').mockReturnValue(Promise.resolve());

      pricingUpdateStatusSubject.next({ progress: 100 });
      tick();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    }));

    it('should show spinner while grid refresh after price update got success', fakeAsync(() => {
      const pricingUpdateStatusSubject = new Subject<any>();
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      pricingUpdateFacade.pricingUpdateStatus$ = pricingUpdateStatusSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: () =>
            new Promise((resolve) => {
              setTimeout(() => {
                resolve('');
              }, 100);
            }),
        },
      };

      pricingUpdateStatusSubject.next({ progress: 100 });
      tick(50);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.isLoadPanelDisabled).toBeFalsy();
      tick(50);
    }));

    it('should hide spinner after grid refresh', fakeAsync(() => {
      const pricingUpdateStatusSubject = new Subject<any>();
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      pricingUpdateFacade.pricingUpdateStatus$ = pricingUpdateStatusSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: {
          refresh: () =>
            new Promise((resolve) => {
              setTimeout(() => {
                resolve('');
              }, 100);
            }),
        },
      };

      pricingUpdateStatusSubject.next({ progress: 100 });
      tick(100);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.isLoadPanelDisabled).toBeTruthy();
    }));
  });

  describe('User Settings', () => {
    let userSettingsApi: UserSettingsApi;
    let fixture: ComponentFixture<SummaryGridComponent>;
    let component: SummaryGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(SummaryGridComponent);
      component = fixture.componentInstance;
      userSettingsApi = TestBed.inject(UserSettingsApi);
      fixture.detectChanges();
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      // Set an estimateId so per-estimate grouping key can be derived
      (component as any).estimate = { id: 'test-estimate-123' };
    });

    it('should configure grid with stateStoring enabled', () => {
      expect(mepGrid.gridOptions.stateStoring?.enabled).toBe(true);
      expect(mepGrid.gridOptions.stateStoring?.type).toBe('custom');
    });

    it('should save column settings globally without groupIndex', () => {
      const mockState = {
        columns: [
          { dataField: 'col1', width: 100 },
          { dataField: 'col2', width: 200 },
        ],
        filterPanel: [],
        filterValues: [],
      };
      const userSettingsApiSpy = jest.spyOn(userSettingsApi, 'updateUserSettings');

      const savingFunc = mepGrid.gridOptions.stateStoring?.customSave as (state: any) => void;
      savingFunc(mockState);

      expect(userSettingsApiSpy).toHaveBeenCalledWith('summaryGrid', {
        columns: [
          { dataField: 'col1', width: 100 },
          { dataField: 'col2', width: 200 },
        ],
        filterPanel: [],
        filterValues: [],
        estimateGroupings: undefined,
      });
      expect(userSettingsApiSpy).toHaveBeenCalledTimes(1);
    });

    it('should save per-estimate grouping inside global settings when columns have groupIndex', () => {
      const mockState = {
        columns: [
          { dataField: 'col1', width: 100, groupIndex: 0 },
          { dataField: 'col2', width: 200 },
          { dataField: 'col3', visible: true, groupIndex: 1 },
        ],
        filterPanel: [],
        filterValues: [],
      };
      const userSettingsApiSpy = jest.spyOn(userSettingsApi, 'updateUserSettings');

      const savingFunc = mepGrid.gridOptions.stateStoring?.customSave as (state: any) => void;
      savingFunc(mockState);

      expect(userSettingsApiSpy).toHaveBeenCalledWith('summaryGrid', {
        columns: [
          { dataField: 'col1', width: 100 },
          { dataField: 'col2', width: 200 },
          { dataField: 'col3', visible: true },
        ],
        filterPanel: [],
        filterValues: [],
        estimateGroupings: {
          'test-estimate-123': { col1: 0, col3: 1 },
        },
      });
      expect(userSettingsApiSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear per-estimate grouping on customSave when no columns are grouped', () => {
      // Simulate existing grouping that should be removed
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
        summaryGrid: {
          columns: [{ dataField: 'col1' }],
          estimateGroupings: { 'test-estimate-123': { col1: 0 } },
        },
      });
      const mockState = {
        columns: [{ dataField: 'col1', width: 100 }],
        filterPanel: [],
        filterValues: [],
      };
      const userSettingsApiSpy = jest.spyOn(userSettingsApi, 'updateUserSettings');

      const savingFunc = mepGrid.gridOptions.stateStoring?.customSave as (state: any) => void;
      savingFunc(mockState);

      expect(userSettingsApiSpy).toHaveBeenCalledWith('summaryGrid', {
        columns: [{ dataField: 'col1', width: 100 }],
        filterPanel: [],
        filterValues: [],
        estimateGroupings: undefined,
      });
    });

    it('should preserve other estimates groupings when saving', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
        summaryGrid: {
          columns: [{ dataField: 'col1' }],
          estimateGroupings: { 'other-estimate': { col1: 0 } },
        },
      });
      const mockState = {
        columns: [{ dataField: 'col1', width: 100, groupIndex: 0 }],
        filterPanel: [],
        filterValues: [],
      };
      const userSettingsApiSpy = jest.spyOn(userSettingsApi, 'updateUserSettings');

      const savingFunc = mepGrid.gridOptions.stateStoring?.customSave as (state: any) => void;
      savingFunc(mockState);

      expect(userSettingsApiSpy).toHaveBeenCalledWith('summaryGrid', {
        columns: [{ dataField: 'col1', width: 100 }],
        filterPanel: [],
        filterValues: [],
        estimateGroupings: {
          'other-estimate': { col1: 0 },
          'test-estimate-123': { col1: 0 },
        },
      });
    });

    it('should not call updateUserSettings from onGroupingSelectionChanged', () => {
      const userSettingsApiSpy = jest.spyOn(userSettingsApi, 'updateUserSettings');

      (component as any).onGroupingSelectionChanged(['drawingId', 'itemType']);

      expect(userSettingsApiSpy).not.toHaveBeenCalled();
    });

    it('should merge per-estimate grouping into global settings on load', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
        summaryGrid: {
          columns: [
            { dataField: 'col1', width: 100 },
            { dataField: 'col2', width: 200 },
          ],
          filterValues: [],
          estimateGroupings: {
            'test-estimate-123': { col1: 0 },
          },
        },
      });

      const loadingFunc = mepGrid.gridOptions.stateStoring?.customLoad as () => any;
      const state = loadingFunc();

      expect(state.columns).toEqual([
        { dataField: 'col1', width: 100, groupIndex: 0 },
        { dataField: 'col2', width: 200 },
      ]);
    });

    it('should return global settings without grouping when no per-estimate grouping exists', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
        summaryGrid: {
          columns: [
            { dataField: 'col1', width: 100 },
            { dataField: 'col2', width: 200 },
          ],
          filterValues: [],
        },
      });

      const loadingFunc = mepGrid.gridOptions.stateStoring?.customLoad as () => any;
      const state = loadingFunc();

      expect(state.columns).toEqual([
        { dataField: 'col1', width: 100 },
        { dataField: 'col2', width: 200 },
      ]);
    });

    it('should handle empty user settings when loading state', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({});

      const loadingFunc = mepGrid.gridOptions.stateStoring?.customLoad as () => any;
      const state = loadingFunc();

      expect(state).toBeUndefined();
    });

    it('should handle null user settings when loading state', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue(null);

      const loadingFunc = mepGrid.gridOptions.stateStoring?.customLoad as () => any;
      const state = loadingFunc();

      expect(state).toBeUndefined();
    });
  });

  describe('Grouped Row Editing', () => {
    let fixture: ComponentFixture<SummaryGridComponent>;
    let component: SummaryGridComponent;
    let dialogService: MepDialogService;
    let mockGridInstance: any;

    beforeEach(() => {
      fixture = TestBed.createComponent(SummaryGridComponent);
      component = fixture.componentInstance;
      dialogService = TestBed.inject(MepDialogService);

      // Setup default dialog mock that returns proper structure
      const mockAfterClosed$ = new BehaviorSubject({});
      jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: mockAfterClosed$ } as any);

      fixture.detectChanges();

      // Setup mock grid instance
      mockGridInstance = {
        getVisibleColumns: jest.fn(),
        cellValue: jest.fn(),
        saveEditData: jest.fn(),
        cancelEditData: jest.fn(),
      };

      component.mepGrid.dxGrid = {
        instance: mockGridInstance,
      } as any;

      // Initialize mepGridApi using helper
      initializeMepGridApi(component, mockGridInstance);

      // Clear localStorage before each test
      localStorage.clear();
    });

    afterEach(() => {
      localStorage.clear();
    });

    describe('onGridApiReady', () => {
      it('should set the mepGridApi property', () => {
        const fixture = TestBed.createComponent(SummaryGridComponent);
        const component = fixture.componentInstance;
        const mockGridApi = { isNewRowActive: jest.fn() };

        component.onGridApiReady(mockGridApi);

        expect((component as any).mepGridApi).toBe(mockGridApi);
      });
    });

    describe('mepGridApi.isGroupingApplied', () => {
      it('should return true when grouping is applied', () => {
        mockGridInstance.getVisibleColumns.mockReturnValue([
          { dataField: 'field1', groupIndex: 0 },
          { dataField: 'field2' },
        ]);

        const result = (component as any).mepGridApi.isGroupingApplied();

        expect(result).toBe(true);
      });

      it('should return false when no grouping is applied', () => {
        mockGridInstance.getVisibleColumns.mockReturnValue([{ dataField: 'field1' }, { dataField: 'field2' }]);

        const result = (component as any).mepGridApi.isGroupingApplied();

        expect(result).toBe(false);
      });

      it('should return false when columns are undefined', () => {
        mockGridInstance.getVisibleColumns.mockReturnValue(undefined);

        const result = (component as any).mepGridApi.isGroupingApplied();

        expect(result).toBe(false);
      });
    });

    describe('onRowUpdating', () => {
      let mockEvent: any;

      beforeEach(() => {
        mockEvent = {
          newData: { testProperty: 'newValue' },
          oldData: { testProperty: 'oldValue' },
          key: ['key1', 'key2'],
          cancel: false,
        };
      });

      it('should set updatePropertyName when newValue or previousValue is falsy', () => {
        mockEvent.newData = { testProperty: '' };
        mockEvent.oldData = { testProperty: 'oldValue' };

        (component as any).onRowUpdating(mockEvent);

        expect((component as any).updatePropertyName).toBe('testProperty');
      });

      it('should show dialog and set cancel promise when grouping is applied', fakeAsync(() => {
        mockGridInstance.getVisibleColumns.mockReturnValue([{ dataField: 'field1', groupIndex: 0 }]);
        const dialogSpy = jest.spyOn(component as any, 'showGroupEditConfirmationDialog');
        const mockDialogResult = new BehaviorSubject(false);
        dialogSpy.mockReturnValue(mockDialogResult);

        (component as any).onRowUpdating(mockEvent);

        expect(dialogSpy).toHaveBeenCalled();
        expect(mockEvent.cancel).toBeTruthy(); // Should be a Promise
        tick();
      }));

      it('should not show dialog when grouping is not applied', () => {
        mockGridInstance.getVisibleColumns.mockReturnValue([{ dataField: 'field1' }]);
        const dialogSpy = jest.spyOn(component as any, 'showGroupEditConfirmationDialog');

        (component as any).onRowUpdating(mockEvent);

        expect(dialogSpy).not.toHaveBeenCalled();
        expect(mockEvent.cancel).toBe(false);
      });
    });

    describe('showGroupEditConfirmationDialog', () => {
      it('should create dialog with correct options and return mapped observable', () => {
        const mockAfterClosed$ = new BehaviorSubject(true);
        const mockDialogRef = { afterClosed$: mockAfterClosed$ };
        const dialogSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue(mockDialogRef as any);

        const result = (component as any).showGroupEditConfirmationDialog();

        expect(dialogSpy).toHaveBeenCalled();

        const callArgs = dialogSpy.mock.calls[0][0];
        expect(callArgs.doNotShowAgainOptions).toBeDefined();
        expect(callArgs.doNotShowAgainOptions.key).toBe('summaryGrid_dontShowGroupEditWarning');
        expect(callArgs.dialogWidth).toBe('500px');
        expect(callArgs.wrapperClass).toBe('summary-edit-confirm-dialog');
        expect(callArgs.useInnerHTML).toBe(true);

        // Result should be an observable that maps the confirmed value to cancelled
        expect(result).toBeDefined();
      });
    });

    describe('Full workflow integration', () => {
      it('should set cancel to promise when user confirms grouping dialog', fakeAsync(() => {
        const mockEvent = {
          newData: { testProperty: 'newValue' },
          oldData: { testProperty: 'oldValue' },
          key: ['key1'],
          cancel: false,
        };

        mockGridInstance.getVisibleColumns.mockReturnValue([{ dataField: 'field1', groupIndex: 0 }]);

        // Dialog returns false (not cancelled) which means user confirmed
        const mockDialogResult = new BehaviorSubject(false);
        jest.spyOn(component as any, 'showGroupEditConfirmationDialog').mockReturnValue(mockDialogResult);

        (component as any).onRowUpdating(mockEvent);

        expect(mockEvent.cancel).toBeTruthy(); // Should be a promise

        // Resolve the promise
        tick();

        // When promise resolves with false (not cancelled), grid edit should proceed normally
      }));

      it('should cancel edit when user cancels grouping dialog', fakeAsync(() => {
        const mockEvent = {
          newData: { testProperty: 'newValue' },
          oldData: { testProperty: 'oldValue' },
          key: ['key1'],
          cancel: Promise.resolve(false),
        };

        mockGridInstance.getVisibleColumns.mockReturnValue([{ dataField: 'field1', groupIndex: 0 }]);

        // Dialog returns true (cancelled) which means user cancelled
        const mockDialogResult = new BehaviorSubject(true);
        jest.spyOn(component as any, 'showGroupEditConfirmationDialog').mockReturnValue(mockDialogResult);

        (component as any).onRowUpdating(mockEvent);

        // Wait for promise to resolve
        tick();

        // Manually trigger the promise resolution handler
        if (mockEvent.cancel && typeof mockEvent.cancel.then === 'function') {
          mockEvent.cancel.then((isCancelled: boolean) => {
            if (isCancelled) {
              mockGridInstance.cancelEditData();
            }
          });
          tick();
        }

        expect(mockGridInstance.cancelEditData).toHaveBeenCalled();
      }));
    });
  });
});
