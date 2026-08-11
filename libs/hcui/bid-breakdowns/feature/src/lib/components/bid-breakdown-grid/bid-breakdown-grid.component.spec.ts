import { signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdown, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BID_BREAKDOWN_ROUTE_PATHS } from '@hcworkspace/hcui/bid-breakdowns/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownGridComponent } from './bid-breakdown-grid.component';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Subject } from 'rxjs';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-grid.component');

class MockBidBreakdownGridConfig {
  getDefaultView = jest.fn(
    (): View => ({
      id: 'bid-breakdown-default',
      name: 'All Columns',
      gridConfig: null,
      isDefaultView: true,
    })
  );

  getGridOptions = jest.fn(
    (
      messageTemplate?: TemplateRef<any>,
      _downloadTemplate?: TemplateRef<any>,
      _viewSelectorTemplate?: TemplateRef<any>,
      _viewOptionsTemplate?: TemplateRef<any>,
      customLoad?: () => Promise<unknown>,
      customSave?: (state: unknown) => void
    ) => {
      return {
        keyExpr: 'description',
        columns: [],
        dataSource: [],
        stateStoring: { enabled: true, type: 'custom' as const, customLoad, customSave },
        filterRow: { visible: false, operationDescriptions: {} },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: true,
          showColumnPicker: true,
          reorderItems: { isVisible: signal(true), isDisabled: signal(false) },
          items: [],
        },
        noDataInfoGraphic: {
          imageSrc: '',
          title: '',
          message: '',
          messageTemplate: messageTemplate,
          showOnlyOnInitialLoad: false,
        },
      } as MEPGridOptions;
    }
  );
}

describe('BidBreakdownGridComponent', () => {
  let component: BidBreakdownGridComponent;
  let fixture: ComponentFixture<BidBreakdownGridComponent>;
  let mockGridConfig: MockBidBreakdownGridConfig;
  let mockAuthenticateApi: AuthenticateApi;
  let mockExportService: BidBreakdownExportService;
  let mockEstimatesApi: EstimatesApi;
  let mockBidBreakdownFacade: BidBreakdownFacade;
  let mockRouter: Router;
  let translocoService: TranslocoService;
  let mockGridViewsApi: GridViewsApi;
  let mockToastService: MepToastService;

  let selectedViewSignal = signal<View | null>(null);
  let isGridViewUpdatedSignal = signal(false);
  let isGridEditedSignal = signal(false);
  let appSettingsGroupExists$: Subject<boolean>;

  const mockBidBreakdownData: BidBreakdown[] = [
    {
      description: 'Test Item 1',
      id: 'bd-1',
      materialCost: 100,
      laborCost: 50,
      laborHrs: 2.5,
      totalLaborCost: 100,
      totalLaborHrs: 2.5,
      indLaborCost: 0,
      indLaborHrs: 0,
      laborFactCost: 0,
      laborFactHrs: 0,
      subContractorsCost: 0,
      equipmentCost: 0,
      generalExpensesCost: 0,
      quotesCost: 0,
      adjustmentsCost: 0,
      overheadCost: 0,
      markupCost: 0,
      totalCost: 0,
      quantity: 5,
      totalPerQty: 15,
      materialPerQty: 16,
      totalLaborPerQty: 17,
      equipmentPerQty: 18,
      generalExpensesPerQty: 19,
      subContractorsPerQty: 20,
      quotesPerQty: 21,
      overheadPerQty: 22,
      markupPerQty: 23,
      adjustmentsPerQty: 24,
      laborFactPerQty: 25,
    },
    {
      description: 'Test Item 2',
      id: 'bd-2',
      materialCost: 200,
      laborCost: 75,
      laborHrs: 3.75,
      totalLaborCost: 150,
      totalLaborHrs: 3.75,
      indLaborCost: 0,
      indLaborHrs: 0,
      laborFactCost: 0,
      laborFactHrs: 0,
      subContractorsCost: 0,
      equipmentCost: 0,
      generalExpensesCost: 0,
      quotesCost: 0,
      adjustmentsCost: 0,
      overheadCost: 0,
      markupCost: 0,
      totalCost: 0,
      quantity: 10,
      totalPerQty: 26,
      materialPerQty: 27,
      totalLaborPerQty: 28,
      equipmentPerQty: 29,
      generalExpensesPerQty: 30,
      subContractorsPerQty: 31,
      quotesPerQty: 32,
      overheadPerQty: 33,
      markupPerQty: 34,
      adjustmentsPerQty: 35,
      laborFactPerQty: 36,
    },
  ];

  /** Builds the expected mapped view for a source BidBreakdown; mirrors the shape produced by the component. */
  const expectedView = (source: BidBreakdown, overrides: Partial<BidBreakdownView> = {}): BidBreakdownView => ({
    id: source.id,
    parentId: source.parentId ?? null,
    description: source.description as string,
    totalCost: source.totalCost,
    totalPerQty: source.totalPerQty,
    quantity: source.quantity,
    materialCost: source.materialCost,
    totalLaborHrs: source.totalLaborHrs,
    totalLaborCost: source.totalLaborCost,
    laborCost: source.laborCost,
    laborHrs: source.laborHrs,
    laborFactCost: source.laborFactCost,
    laborFactHrs: source.laborFactHrs,
    indLaborCost: source.indLaborCost,
    indLaborHrs: source.indLaborHrs,
    equipmentCost: source.equipmentCost,
    generalExpensesCost: source.generalExpensesCost,
    subContractorsCost: source.subContractorsCost,
    quotesCost: source.quotesCost,
    adjustmentsCost: source.adjustmentsCost,
    overheadCost: source.overheadCost,
    markupCost: source.markupCost,
    materialPerQty: source.materialPerQty,
    totalLaborPerQty: source.totalLaborPerQty,
    equipmentPerQty: source.equipmentPerQty,
    generalExpensesPerQty: source.generalExpensesPerQty,
    subContractorsPerQty: source.subContractorsPerQty,
    quotesPerQty: source.quotesPerQty,
    overheadPerQty: source.overheadPerQty,
    markupPerQty: source.markupPerQty,
    adjustmentsPerQty: source.adjustmentsPerQty,
    laborFactPerQty: source.laborFactPerQty,
    ...overrides,
  });

  const createMockGrid = () => {
    const state = jest.fn();
    return {
      state,
      grid: {
        dxGrid: {
          instance: { state },
        },
      },
    };
  };

  const setMepGridSignalValue = (grid: { dxGrid: { instance: { state: jest.Mock } } } | undefined) => {
    Object.defineProperty(component, 'mepGrid', {
      value: () => grid,
      configurable: true,
    });
  };

  /** Creates a minimal DevExtreme grid-instance mock exposing getVisibleColumns. */
  const createGridInstanceMock = (columns: unknown[]) => ({
    getVisibleColumns: jest.fn(() => columns),
  });

  type ContentReadyEvent = Parameters<NonNullable<MEPGridOptions['onContentReady']>>[0];
  type OptionChangedEvent = Parameters<NonNullable<MEPGridOptions['onOptionChanged']>>[0];
  type RowPreparedEvent = Parameters<NonNullable<MEPGridOptions['onRowPrepared']>>[0];
  type RowExpandedEvent = Parameters<NonNullable<MEPGridOptions['onRowExpanded']>>[0];
  type RowCollapsedEvent = Parameters<NonNullable<MEPGridOptions['onRowCollapsed']>>[0];

  const triggerContentReady = (gridInstance: unknown): void =>
    component.gridOptions.onContentReady!({ component: gridInstance } as unknown as ContentReadyEvent);

  const triggerOptionChanged = (event: {
    name?: string;
    fullName?: string;
    value?: unknown;
    component?: unknown;
  }): void => component.gridOptions.onOptionChanged!(event as unknown as OptionChangedEvent);

  const triggerRowPrepared = (event: { rowType: string; data: { id?: string }; rowElement: unknown }): void =>
    component.gridOptions.onRowPrepared!(event as unknown as RowPreparedEvent);

  const triggerRowExpanded = (event: unknown): void =>
    component.gridOptions.onRowExpanded!(event as unknown as RowExpandedEvent);

  const triggerRowCollapsed = (event: unknown): void =>
    component.gridOptions.onRowCollapsed!(event as unknown as RowCollapsedEvent);

  beforeEach(async () => {
    selectedViewSignal = signal<View | null>(null);
    isGridViewUpdatedSignal = signal(false);
    isGridEditedSignal = signal(false);
    appSettingsGroupExists$ = new Subject<boolean>();

    mockAuthenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-123'),
    });

    mockExportService = MockService(BidBreakdownExportService, {
      exportGrid: jest.fn().mockResolvedValue(undefined),
    });

    mockEstimatesApi = MockService(EstimatesApi, {
      selectedEstimate: signal({ id: '1', name: 'Test Estimate' } as Estimate),
    });

    mockBidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: signal({ name: 'Test Breakdown' } as BidBreakdownDefinition),
    });

    mockGridViewsApi = {
      setDefaultView: jest.fn(),
      isApplicationSettingsGroupExists$: () => appSettingsGroupExists$,
      isGridViewUpdated$: () => appSettingsGroupExists$.asObservable(),
      isGridViewUpdated: () => isGridViewUpdatedSignal,
      selectedView$: () => appSettingsGroupExists$.asObservable(),
      selectedView: () => selectedViewSignal,
      getAllGridViews: jest.fn(),
      saveGridView: jest.fn(),
      updateGridView: jest.fn(),
      setSelectedView: jest.fn((view: View) => selectedViewSignal.set(view)),
      checkApplicationSettingsGroupExists: jest.fn(),
      setIsGridUpdated: jest.fn((isUpdated: boolean) => isGridViewUpdatedSignal.set(isUpdated)),
      loadSelectedViewGridConfig: jest.fn().mockResolvedValue(null),
      isGridEdited: isGridEditedSignal,
      setGridEdited: jest.fn((isEdited: boolean) => isGridEditedSignal.set(isEdited)),
    } as unknown as GridViewsApi;

    mockToastService = MockService(MepToastService, {
      success: jest.fn(),
    });

    mockRouter = MockService(Router, {
      navigate: jest.fn(),
    });

    translocoService = MockService(TranslocoService, {
      translate: jest.fn().mockImplementation((key: string) => key),
    });

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: BidBreakdownExportService, useValue: mockExportService },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: BidBreakdownFacade, useValue: mockBidBreakdownFacade },
        { provide: GridViewsApi, useValue: mockGridViewsApi },
        { provide: MepToastService, useValue: mockToastService },
        { provide: Router, useValue: mockRouter },
        { provide: TranslocoService, useValue: translocoService },
      ],
    })
      .overrideComponent(BidBreakdownGridComponent, {
        set: {
          template: '<div></div>',
          providers: [{ provide: BidBreakdownGridConfig, useClass: MockBidBreakdownGridConfig }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(BidBreakdownGridConfig) as unknown as MockBidBreakdownGridConfig;
  });

  afterEach(() => {
    // Clean up spies and mocks
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize grid options with data, template, and user-specific storage', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);

      component.ngOnInit();

      const expectedDataSource = [
        expectedView(mockBidBreakdownData[0]),
        expectedView(mockBidBreakdownData[1]),
      ] as BidBreakdownView[];

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate,
        component.viewSelectorTemplate,
        component.viewOptionsTemplate,
        expect.any(Function),
        expect.any(Function)
      );
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
    });

    it('should setup description to "noSystem" for each item when the description is empty', () => {
      const mockData = [
        {
          description: undefined,
          id: 'bd-1',
          materialCost: 10,
          laborCost: 5,
          laborHrs: 1,
          totalLaborCost: 5,
          totalLaborHrs: 1,
          laborFactCost: 40,
          laborFactHrs: 40,
          indLaborCost: 50,
          indLaborHrs: 50,
          subContractorsCost: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          quotesCost: 0,
          adjustmentsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
          quantity: 3,
          totalPerQty: 40,
          materialPerQty: 41,
          totalLaborPerQty: 42,
          equipmentPerQty: 43,
          generalExpensesPerQty: 44,
          subContractorsPerQty: 45,
          quotesPerQty: 46,
          overheadPerQty: 47,
          markupPerQty: 48,
          adjustmentsPerQty: 49,
          laborFactPerQty: 50,
        },
        {
          description: '',
          id: 'bd-2',
          materialCost: 20,
          laborCost: 10,
          laborHrs: 2,
          totalLaborCost: 10,
          totalLaborHrs: 2,
          laborFactCost: 400,
          laborFactHrs: 400,
          indLaborCost: 500,
          indLaborHrs: 500,
          subContractorsCost: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          quotesCost: 0,
          adjustmentsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
          quantity: 7,
          totalPerQty: 51,
          materialPerQty: 52,
          totalLaborPerQty: 53,
          equipmentPerQty: 54,
          generalExpensesPerQty: 55,
          subContractorsPerQty: 56,
          quotesPerQty: 57,
          overheadPerQty: 58,
          markupPerQty: 59,
          adjustmentsPerQty: 60,
          laborFactPerQty: 61,
        },
      ] as BidBreakdown[];
      fixture.componentRef.setInput('bidBreakdowns', mockData);

      component.ngOnInit();

      const expectedDataSource = [
        expectedView(mockData[0], { description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem' }),
        expectedView(mockData[1], { description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem' }),
      ] as BidBreakdownView[];

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate,
        component.viewSelectorTemplate,
        component.viewOptionsTemplate,
        expect.any(Function),
        expect.any(Function)
      );
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
    });

    it('should pass download template to grid config', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate,
        component.viewSelectorTemplate,
        component.viewOptionsTemplate,
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('should build the full hierarchy but only show top-level (parentId === null) rows in the datasource', () => {
      const hierarchicalData: BidBreakdown[] = [
        { ...mockBidBreakdownData[0], id: 'parent-1', parentId: null },
        { ...mockBidBreakdownData[1], id: 'child-1', parentId: 'parent-1' },
      ];
      fixture.componentRef.setInput('bidBreakdowns', hierarchicalData);

      component.ngOnInit();

      expect(component.allHierarchyData).toEqual([
        expectedView(hierarchicalData[0], { id: 'parent-1', parentId: null }),
        expectedView(hierarchicalData[1], { id: 'child-1', parentId: 'parent-1' }),
      ]);
      expect(component.gridOptions.dataSource).toEqual([
        expectedView(hierarchicalData[0], { id: 'parent-1', parentId: null }),
      ]);
    });

    [
      {
        description: 'empty data array',
        setupInput: () => fixture.componentRef.setInput('bidBreakdowns', []),
        expectedData: [],
      },
      {
        description: 'default empty array if no data provided',
        setupInput: () => {},
        expectedData: [],
      },
    ].forEach(({ description, setupInput, expectedData }) => {
      it(`should handle ${description}`, () => {
        setupInput();
        component.ngOnInit();

        expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
          component.noDataMessageTemplate,
          component.downloadBidBreakdownTemplate,
          component.viewSelectorTemplate,
          component.viewOptionsTemplate,
          expect.any(Function),
          expect.any(Function)
        );
        expect(component.gridOptions.dataSource).toEqual(expectedData);
        expect(component.gridOptions).toBeDefined();
      });
    });

    it('should update grid options when data input changes', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      const expectedDataSource = [
        expectedView(mockBidBreakdownData[0]),
        expectedView(mockBidBreakdownData[1]),
      ] as BidBreakdownView[];
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);

      const newData: BidBreakdown[] = [
        {
          description: 'Test Item 3',
          id: 'bd-3',
          materialCost: 200,
          laborCost: 100,
          laborHrs: 5,
          totalLaborHrs: 5,
          totalLaborCost: 100,
          indLaborCost: 0,
          indLaborHrs: 0,
          laborFactCost: 0,
          laborFactHrs: 0,
          subContractorsCost: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          quotesCost: 0,
          adjustmentsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
          quantity: 15,
          totalPerQty: 65,
          materialPerQty: 66,
          totalLaborPerQty: 67,
          equipmentPerQty: 68,
          generalExpensesPerQty: 69,
          subContractorsPerQty: 70,
          quotesPerQty: 71,
          overheadPerQty: 72,
          markupPerQty: 73,
          adjustmentsPerQty: 74,
          laborFactPerQty: 75,
        },
      ];
      fixture.componentRef.setInput('bidBreakdowns', newData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toEqual([expectedView(newData[0])]);
    });

    it('should call getAllGridViews when application settings group exists', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();

      appSettingsGroupExists$.next(true);

      expect(mockGridViewsApi.getAllGridViews).toHaveBeenCalled();
    });

    it('should set selected view to default when application settings group does not exist', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();

      appSettingsGroupExists$.next(false);

      expect(mockGridViewsApi.setSelectedView).toHaveBeenCalledWith(
        {
          id: 'bid-breakdown-default',
          name: 'All Columns',
          gridConfig: null,
          isDefaultView: true,
        },
        'bid-breakdown-grid'
      );
    });
  });

  describe('grid options', () => {
    it('should configure all grid options correctly', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      const expectedDataSource = [
        expectedView(mockBidBreakdownData[0]),
        expectedView(mockBidBreakdownData[1]),
      ] as BidBreakdownView[];
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
      expect(component.gridOptions.stateStoring?.enabled).toBe(true);
      expect(component.gridOptions.stateStoring?.type).toBe('custom');
      expect(component.gridOptions.keyExpr).toBe('description');
      expect(component.gridOptions.toolbarOptions).toBeDefined();
      expect(component.gridOptions.toolbarOptions?.visible).toBe(true);
      expect(component.gridOptions.toolbarOptions?.showColumnPicker).toBe(true);
    });
  });

  describe('data input', () => {
    it('should accept BidBreakdown array', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      expect(component.bidBreakdowns()).toEqual(mockBidBreakdownData);
    });

    it('should maintain data reference integrity', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      const retrievedData = component.bidBreakdowns();

      expect(retrievedData).toBe(mockBidBreakdownData);
    });
  });

  describe('user-specific storage', () => {
    it('should use custom stateStoring with load and save callbacks', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      expect(component.gridOptions.stateStoring?.enabled).toBe(true);
      expect(component.gridOptions.stateStoring?.type).toBe('custom');
      expect(component.gridOptions.stateStoring?.customLoad).toBeInstanceOf(Function);
      expect(component.gridOptions.stateStoring?.customSave).toBeInstanceOf(Function);
    });

    it('should invoke loadSelectedViewGridConfig when customLoad is called', async () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();

      await component.gridOptions.stateStoring!.customLoad!();

      expect(mockGridViewsApi.loadSelectedViewGridConfig).toHaveBeenCalled();
    });

    it('should update currentGridState when customSave is called', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      const state = { columns: ['description'] };

      component.gridOptions.stateStoring!.customSave!(state);

      expect(component.currentGridState()).toEqual(state);
    });
  });

  describe('grid event callbacks', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    it('should reset isApplyingView to false when onContentReady is called', () => {
      // Drive isApplyingView to true via the apply-view effect
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {} });
      fixture.detectChanges(); // triggers applyViewToGrid → isApplyingView = true

      triggerContentReady(createGridInstanceMock([])); // resets isApplyingView to false

      // Verify: onOptionChanged with 'columns' now triggers setGridEdited(true) since isApplyingView is false
      jest.clearAllMocks();
      triggerOptionChanged({ name: 'columns' });
      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(true);
    });

    it('should snapshot column widths, order and sort into gridLayoutSettings on first onContentReady', () => {
      const gridInstance = createGridInstanceMock([
        { dataField: 'description', visibleWidth: 120, visibleIndex: 0, sortOrder: 'asc', sortIndex: 0 },
        { dataField: 'materialCost', width: 80, visibleIndex: 1 },
        { dataField: undefined, width: 999, visibleIndex: 2 },
      ]);

      triggerContentReady(gridInstance);

      expect(component.gridLayoutSettings()).toEqual({
        columnWidths: [
          { dataField: 'description', width: 120 },
          { dataField: 'materialCost', width: 80 },
        ],
        columnOrder: [
          { dataField: 'description', visibleIndex: 0 },
          { dataField: 'materialCost', visibleIndex: 1 },
        ],
        sortDescriptors: [{ dataField: 'description', sortOrder: 'asc', sortIndex: 0 }],
      });
    });

    it('should not re-snapshot column widths on onContentReady once widths are already captured', () => {
      const firstInstance = createGridInstanceMock([{ dataField: 'description', visibleWidth: 120, visibleIndex: 0 }]);
      triggerContentReady(firstInstance);

      const secondInstance = createGridInstanceMock([{ dataField: 'description', visibleWidth: 300, visibleIndex: 0 }]);
      triggerContentReady(secondInstance);

      // Widths remain from the first snapshot because they were already populated.
      expect(component.gridLayoutSettings().columnWidths).toEqual([{ dataField: 'description', width: 120 }]);
    });

    it('should re-snapshot column widths on onContentReady after a view is applied (discard/delete)', () => {
      const firstInstance = createGridInstanceMock([{ dataField: 'description', visibleWidth: 120, visibleIndex: 0 }]);
      triggerContentReady(firstInstance);

      // Apply a view (mirrors discard/delete flow) → sets isApplyingView = true
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {} });
      fixture.detectChanges(); // triggers applyViewToGrid → isApplyingView = true

      const restoredInstance = createGridInstanceMock([
        { dataField: 'description', visibleWidth: 300, visibleIndex: 0 },
      ]);
      triggerContentReady(restoredInstance);

      // Widths reflect the restored view so child detail grids inherit them.
      expect(component.gridLayoutSettings().columnWidths).toEqual([{ dataField: 'description', width: 300 }]);
    });

    it('should call setGridEdited(true) when columns change and not applying view', () => {
      triggerOptionChanged({ name: 'columns' });

      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(true);
    });

    it('should not call setGridEdited(true) when a non-column option changes', () => {
      triggerOptionChanged({ name: 'filter' });

      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalledWith(true);
    });

    it('should not call setGridEdited(true) when columns change while applying view', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {} });
      fixture.detectChanges(); // triggers applyViewToGrid → isApplyingView = true

      jest.clearAllMocks();
      triggerOptionChanged({ name: 'columns' });

      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalledWith(true);
    });

    it('should snapshot column widths when a column width option changes', () => {
      const gridInstance = createGridInstanceMock([{ dataField: 'description', visibleWidth: 220, visibleIndex: 0 }]);

      triggerOptionChanged({ fullName: 'columns[0].width', component: gridInstance });

      expect(component.gridLayoutSettings().columnWidths).toEqual([{ dataField: 'description', width: 220 }]);
    });

    it('should snapshot column order when a column visibleIndex option changes', () => {
      const gridInstance = createGridInstanceMock([
        { dataField: 'materialCost', visibleIndex: 0 },
        { dataField: 'description', visibleIndex: 1 },
      ]);

      triggerOptionChanged({ fullName: 'columns[1].visibleIndex', component: gridInstance });

      expect(component.gridLayoutSettings().columnOrder).toEqual([
        { dataField: 'materialCost', visibleIndex: 0 },
        { dataField: 'description', visibleIndex: 1 },
      ]);
    });

    it('should extract sort state when a column sortOrder option changes', () => {
      const gridInstance = createGridInstanceMock([
        { dataField: 'description', sortOrder: 'desc', sortIndex: 1 },
        { dataField: 'materialCost', sortOrder: 'asc', sortIndex: 0 },
      ]);

      triggerOptionChanged({ fullName: 'columns[0].sortOrder', component: gridInstance });

      expect(component.gridLayoutSettings().sortDescriptors).toEqual([
        { dataField: 'materialCost', sortOrder: 'asc', sortIndex: 0 },
        { dataField: 'description', sortOrder: 'desc', sortIndex: 1 },
      ]);
    });

    it('should default missing width/visibleIndex/sortIndex values when snapshotting layout', () => {
      const gridInstance = createGridInstanceMock([{ dataField: 'description', width: 90, sortOrder: 'asc' }]);

      triggerContentReady(gridInstance);

      expect(component.gridLayoutSettings()).toEqual({
        columnWidths: [{ dataField: 'description', width: 90 }],
        columnOrder: [{ dataField: 'description', visibleIndex: 0 }],
        sortDescriptors: [{ dataField: 'description', sortOrder: 'asc', sortIndex: 0 }],
      });
    });

    it('should not snapshot layout when an unrelated option changes without a component', () => {
      triggerOptionChanged({ fullName: 'columns[0].width', component: undefined });

      expect(component.gridLayoutSettings().columnWidths).toEqual([]);
    });

    it('should not set storageKey when stateStoring is undefined', () => {
      mockGridConfig.getGridOptions.mockReturnValue({
        ...mockGridConfig.getGridOptions(),
        stateStoring: undefined,
      } as MEPGridOptions);

      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);

      expect(() => component.ngOnInit()).not.toThrow();
      expect(component.gridOptions.stateStoring).toBeUndefined();
    });
  });

  describe('onRowPrepared', () => {
    const makeRowElement = (commandExpandEl: unknown) => {
      const rowClassList = { toggle: jest.fn() };
      return {
        rowElement: {
          querySelector: jest.fn(() => commandExpandEl),
          classList: rowClassList,
        },
        rowClassList,
      };
    };

    const hierarchy: BidBreakdownView[] = [
      { ...expectedView(mockBidBreakdownData[0]), id: 'parent-1', parentId: null },
      { ...expectedView(mockBidBreakdownData[1]), id: 'child-1', parentId: 'parent-1' },
    ];

    it('should bold parent rows and keep the expand icon when the row has children', () => {
      const groupClosedClassList = { remove: jest.fn() };
      const expandClassList = { remove: jest.fn() };
      const commandExpandEl = { firstChild: { classList: groupClosedClassList }, classList: expandClassList };
      const { rowElement, rowClassList } = makeRowElement(commandExpandEl);

      component.onRowPrepared({ rowType: 'data', data: { id: 'parent-1' }, rowElement }, hierarchy);

      expect(groupClosedClassList.remove).not.toHaveBeenCalled();
      expect(expandClassList.remove).not.toHaveBeenCalled();
      expect(rowClassList.toggle).toHaveBeenCalledWith('bid-breakdown-parent-row', true);
    });

    it('should remove the expand icon and not bold rows that have no children', () => {
      const groupClosedClassList = { remove: jest.fn() };
      const expandClassList = { remove: jest.fn() };
      const commandExpandEl = { firstChild: { classList: groupClosedClassList }, classList: expandClassList };
      const { rowElement, rowClassList } = makeRowElement(commandExpandEl);

      component.onRowPrepared({ rowType: 'data', data: { id: 'child-1' }, rowElement }, hierarchy);

      expect(groupClosedClassList.remove).toHaveBeenCalledWith('dx-datagrid-group-closed');
      expect(expandClassList.remove).toHaveBeenCalledWith('dx-datagrid-expand');
      expect(rowClassList.toggle).toHaveBeenCalledWith('bid-breakdown-parent-row', false);
    });

    it('should not throw when the expand command element is missing for a leaf row', () => {
      const { rowElement } = makeRowElement(null);

      expect(() =>
        component.onRowPrepared({ rowType: 'data', data: { id: 'child-1' }, rowElement }, hierarchy)
      ).not.toThrow();
    });

    it('should do nothing for non-data rows', () => {
      const { rowElement, rowClassList } = makeRowElement({ firstChild: null, classList: { remove: jest.fn() } });

      component.onRowPrepared({ rowType: 'header', data: {}, rowElement }, hierarchy);

      expect(rowElement.querySelector).not.toHaveBeenCalled();
      expect(rowClassList.toggle).not.toHaveBeenCalled();
    });

    it('should evaluate children against the full hierarchy when invoked via the wired grid callback', () => {
      const hierarchicalData: BidBreakdown[] = [
        { ...mockBidBreakdownData[0], id: 'parent-1', parentId: null },
        { ...mockBidBreakdownData[1], id: 'child-1', parentId: 'parent-1' },
      ];
      fixture.componentRef.setInput('bidBreakdowns', hierarchicalData);
      component.ngOnInit();

      const groupClosedClassList = { remove: jest.fn() };
      const expandClassList = { remove: jest.fn() };
      const commandExpandEl = { firstChild: { classList: groupClosedClassList }, classList: expandClassList };
      const { rowElement, rowClassList } = makeRowElement(commandExpandEl);

      triggerRowPrepared({ rowType: 'data', data: { id: 'parent-1' }, rowElement });

      expect(rowClassList.toggle).toHaveBeenCalledWith('bid-breakdown-parent-row', true);
    });
  });

  describe('row expand/collapse wiring', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    const rowEvent = (key: string) => ({
      key,
      component: {
        getRowIndexByKey: jest.fn(() => 0),
        getRowElement: jest.fn(() => [{ classList: { add: jest.fn(), remove: jest.fn() } }]),
      },
    });

    it('should track expanded keys in the shared set when a row is expanded', () => {
      triggerRowExpanded(rowEvent('parent-1'));

      expect(component.globalExpandedIds.has('parent-1')).toBe(true);
    });

    it('should remove expanded keys from the shared set when a row is collapsed', () => {
      triggerRowExpanded(rowEvent('parent-1'));
      triggerRowCollapsed(rowEvent('parent-1'));

      expect(component.globalExpandedIds.has('parent-1')).toBe(false);
    });
  });

  describe('export functionality', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    it('should call export service when export callback is invoked', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith({
        gridInstance: mockGrid.grid.dxGrid.instance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        currencySymbol: undefined,
        columns: component.gridOptions.columns,
        allHierarchyData: component.allHierarchyData,
      });
    });

    it('should not call export service if grid instance is not available', () => {
      setMepGridSignalValue(undefined);

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should not call export service if dxGrid is not available', () => {
      setMepGridSignalValue({ dxGrid: undefined } as any);

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should not call export service if dxGrid instance is not available', () => {
      setMepGridSignalValue({ dxGrid: { instance: undefined } } as any);

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should use computed estimate name from EstimatesApi', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      // Update the estimate name
      jest
        .spyOn(mockEstimatesApi, 'selectedEstimate')
        .mockReturnValue({ id: '2', name: 'Updated Estimate' } as Estimate);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          estimateName: 'Updated Estimate',
        })
      );
    });

    it('should use computed breakdown name from BidBreakdownFacade', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      // Update the breakdown name
      jest
        .spyOn(mockBidBreakdownFacade, 'selectedBidBreakdownDefinition')
        .mockReturnValue({ name: 'Updated Breakdown' } as BidBreakdownDefinition);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          bidBreakdownName: 'Updated Breakdown',
        })
      );
    });

    it('should handle missing estimate name gracefully', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      jest.spyOn(mockEstimatesApi, 'selectedEstimate').mockReturnValue(null as unknown as Estimate);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          estimateName: '',
        })
      );
    });

    it('should handle missing breakdown name gracefully', () => {
      jest
        .spyOn(mockBidBreakdownFacade, 'selectedBidBreakdownDefinition')
        .mockReturnValue(null as unknown as BidBreakdownDefinition);
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          bidBreakdownName: '',
        })
      );
    });

    it('should pass the full hierarchy data to the export service', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          allHierarchyData: component.allHierarchyData,
        })
      );
    });

    describe('Empty State Rendering', () => {
      it('should pass template to grid options', () => {
        fixture.componentRef.setInput('bidBreakdowns', []);
        component.ngOnInit();
        expect(component.gridOptions.noDataInfoGraphic?.messageTemplate).toBe(component.noDataMessageTemplate);
      });
    });
  });

  describe('onGenerateReportClick', () => {
    it(`should navigate to /${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`, () => {
      component.onGenerateReportClick();

      expect(mockRouter.navigate).toHaveBeenCalledWith([`/${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`]);
    });
  });

  // ── Views ─────────────────────────────────────────────────────────────────

  describe('view actions', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    it('should save current grid state for a non-default selected view', () => {
      const selectedView: View = {
        id: 'view-1',
        name: 'Custom View',
        gridConfig: { columns: [] },
        isDefaultView: false,
        inactiveColumnsInfo: ['total'],
      };
      selectedViewSignal.set(selectedView);
      component.currentGridState.set({ columns: ['description'] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).toHaveBeenCalledWith(
        'view-1',
        'Value',
        {
          gridConfig: { columns: ['description'] },
          inactiveColumnsInfo: ['total'],
        },
        'bid-breakdown-grid'
      );
    });

    it('should default inactiveColumnsInfo to empty array when not set on view', () => {
      selectedViewSignal.set({
        id: 'view-no-inactive',
        name: 'Custom View',
        gridConfig: {},
        isDefaultView: false,
      });
      component.currentGridState.set({ columns: ['description'] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).toHaveBeenCalledWith(
        'view-no-inactive',
        'Value',
        {
          gridConfig: { columns: ['description'] },
          inactiveColumnsInfo: [],
        },
        'bid-breakdown-grid'
      );
    });

    it('should not save view changes when selected view is the default view', () => {
      selectedViewSignal.set({
        id: 'default-view',
        name: 'All Columns',
        gridConfig: null,
        isDefaultView: true,
      });
      component.currentGridState.set({ columns: [] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should not save view changes when currentGridState is null', () => {
      selectedViewSignal.set({
        id: 'view-1',
        name: 'Custom View',
        gridConfig: null,
        isDefaultView: false,
      });
      component.currentGridState.set(null);

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should not save view changes when no view is selected', () => {
      selectedViewSignal.set(null);
      component.currentGridState.set({ columns: [] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should discard view changes by applying the selected view state to the grid', () => {
      const selectedView: View = {
        id: 'view-2',
        name: 'Saved View',
        gridConfig: { columns: [{ dataField: 'description' }] },
        isDefaultView: false,
      };
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set(selectedView);
      fixture.detectChanges();

      component.onDiscardViewChanges();

      expect(mockGrid.state).toHaveBeenCalledWith(selectedView.gridConfig);
      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
    });

    it('should call state(null) when selected view has no gridConfig', () => {
      const selectedView: View = {
        id: 'view-null-config',
        name: 'Saved View',
        gridConfig: undefined as unknown as View['gridConfig'],
        isDefaultView: false,
      };
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set(selectedView);
      fixture.detectChanges();

      component.onDiscardViewChanges();

      expect(mockGrid.state).toHaveBeenCalledWith(null);
    });

    it('should not discard view changes when no view is selected', () => {
      const applyViewToGridSpy = jest.spyOn(component as any, 'applyViewToGrid');
      selectedViewSignal.set(null);
      setMepGridSignalValue(undefined);

      component.onDiscardViewChanges();

      expect(applyViewToGridSpy).not.toHaveBeenCalled();
    });

    it('should not discard view changes when grid is not available', () => {
      selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {}, isDefaultView: false });
      setMepGridSignalValue(undefined);

      expect(() => component.onDiscardViewChanges()).not.toThrow();
      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalled();
    });
  });

  describe('constructor effects', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    describe('apply-view effect', () => {
      it('should apply view to grid when selectedView changes and grid instance is available', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: { columns: [] } });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledWith({ columns: [] });
        expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
      });

      it('should call state(null) when view gridConfig is null', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v-null', name: 'Null Config', gridConfig: null });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledWith(null);
      });

      it('should not apply view when selectedView is null', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);
        selectedViewSignal.set(null);
        fixture.detectChanges();

        expect(mockGrid.state).not.toHaveBeenCalled();
      });

      it('should not apply view when grid instance is not available', () => {
        setMepGridSignalValue(undefined);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {} });
        fixture.detectChanges();

        expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalled();
      });

      it('should not reapply view when view, grid, and gridConfig are all unchanged', () => {
        const sharedConfig = { columns: [{ dataField: 'labor' }] };
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();
        mockGrid.state.mockClear();

        selectedViewSignal.set({ id: 'v1', name: 'View (same config ref)', gridConfig: sharedConfig });
        fixture.detectChanges();

        expect(mockGrid.state).not.toHaveBeenCalled();
      });

      it('should reapply view when gridConfig reference changes for same view id', () => {
        const config1 = { columns: [{ dataField: 'col1' }] };
        const config2 = { columns: [{ dataField: 'col2' }] };
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: config1 });
        fixture.detectChanges();

        selectedViewSignal.set(null);
        fixture.detectChanges();

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: config2 });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledTimes(2);
      });

      it('should reapply view when grid reference changes for same view id and config', () => {
        const sharedConfig = { columns: [] };
        const mockGrid1 = createMockGrid();
        const mockGrid2 = createMockGrid();

        setMepGridSignalValue(mockGrid1.grid);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();

        selectedViewSignal.set(null);
        fixture.detectChanges();

        setMepGridSignalValue(mockGrid2.grid);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();

        expect(mockGrid2.state).toHaveBeenCalledWith(sharedConfig);
      });
    });

    describe('grid-view-updated effect', () => {
      it('should show success toast when a non-default view update completes', () => {
        selectedViewSignal.set({ id: 'v1', name: 'My View', gridConfig: null, isDefaultView: false });
        isGridViewUpdatedSignal.set(true);
        fixture.detectChanges();

        expect(translocoService.translate).toHaveBeenCalledWith('gridViewsFeature.createView.successMessage', {
          viewName: 'My View',
        });
        expect(mockToastService.success).toHaveBeenCalled();
        expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
        expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false, 'bid-breakdown-grid');
      });

      it('should reset the updated flag without a toast when the default view is selected', () => {
        selectedViewSignal.set({
          id: 'bid-breakdown-default',
          name: 'All Columns',
          gridConfig: null,
          isDefaultView: true,
        });
        isGridViewUpdatedSignal.set(true);
        fixture.detectChanges();

        expect(mockToastService.success).not.toHaveBeenCalled();
        expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false, 'bid-breakdown-grid');
      });

      it('should reset the updated flag without a toast when no view is selected', () => {
        selectedViewSignal.set(null);
        isGridViewUpdatedSignal.set(true);
        fixture.detectChanges();

        expect(mockToastService.success).not.toHaveBeenCalled();
        expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false, 'bid-breakdown-grid');
      });

      it('should not show toast when isGridViewUpdated is false', () => {
        selectedViewSignal.set({ id: 'v1', name: 'My View', gridConfig: null, isDefaultView: false });
        isGridViewUpdatedSignal.set(false);
        fixture.detectChanges();

        expect(mockToastService.success).not.toHaveBeenCalled();
      });
    });
  });
});
