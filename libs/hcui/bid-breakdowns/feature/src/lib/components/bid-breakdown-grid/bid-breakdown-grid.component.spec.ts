import { signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdown, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BID_BREAKDOWN_ROUTE_PATHS } from '@hcworkspace/hcui/bid-breakdowns/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { DxDataGridComponent } from 'devextreme-angular';
import dxDataGrid from 'devextreme/ui/data_grid';
import { BidBreakdownGridComponent } from './bid-breakdown-grid.component';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-grid.component');

class MockBidBreakdownGridConfig {
  getGridOptions = jest.fn(
    (messageTemplate?: TemplateRef<any>) =>
      ({
        keyExpr: 'description',
        columns: [],
        dataSource: [],
        stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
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
      }) as MEPGridOptions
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
      adjustementsCost: 0,
      overheadCost: 0,
      markupCost: 0,
      totalCost: 0,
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
      adjustementsCost: 0,
      overheadCost: 0,
      markupCost: 0,
      totalCost: 0,
    },
  ];

  beforeEach(async () => {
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
        { provide: Router, useValue: mockRouter },
        { provide: TranslocoService, useValue: translocoService },
      ],
    })
      .overrideComponent(BidBreakdownGridComponent, {
        set: {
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
        {
          description: 'Test Item 1',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 100,
          totalLaborHrs: 2.5,
          totalLaborCost: 100,
          laborCost: 50,
          laborHrs: 2.5,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
        {
          description: 'Test Item 2',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 200,
          totalLaborHrs: 3.75,
          totalLaborCost: 150,
          laborCost: 75,
          laborHrs: 3.75,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
      ] as BidBreakdownView[];

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate
      );
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
      expect(component.gridOptions.stateStoring?.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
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
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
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
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
        },
      ] as BidBreakdown[];
      fixture.componentRef.setInput('bidBreakdowns', mockData);

      component.ngOnInit();

      const expectedDataSource = [
        {
          description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 10,
          totalLaborHrs: 1,
          totalLaborCost: 5,
          laborCost: 5,
          laborHrs: 1,
          laborFactCost: 40,
          laborFactHrs: 40,
          indLaborCost: 50,
          indLaborHrs: 50,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
        {
          description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 20,
          totalLaborHrs: 2,
          totalLaborCost: 10,
          laborCost: 10,
          laborHrs: 2,
          laborFactCost: 400,
          laborFactHrs: 400,
          indLaborCost: 500,
          indLaborHrs: 500,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
      ] as BidBreakdownView[];

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate
      );
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
      expect(component.gridOptions.stateStoring?.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
    });

    it('should pass download template to grid config', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate
      );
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
          component.downloadBidBreakdownTemplate
        );
        expect(component.gridOptions.dataSource).toEqual(expectedData);
        expect(component.gridOptions).toBeDefined();
      });
    });

    it('should update grid options when data input changes', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      const expectedDataSource = [
        {
          description: 'Test Item 1',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 100,
          totalLaborHrs: 2.5,
          totalLaborCost: 100,
          laborCost: 50,
          laborHrs: 2.5,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
        {
          description: 'Test Item 2',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 200,
          totalLaborHrs: 3.75,
          totalLaborCost: 150,
          laborCost: 75,
          laborHrs: 3.75,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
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
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          totalCost: 0,
        },
      ];
      const newExpectedDataSource = [
        {
          description: 'Test Item 3',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 200,
          totalLaborHrs: 5,
          totalLaborCost: 100,
          laborCost: 100,
          laborHrs: 5,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
      ] as BidBreakdownView[];
      fixture.componentRef.setInput('bidBreakdowns', newData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toEqual(newExpectedDataSource);
    });
  });

  describe('grid options', () => {
    it('should configure all grid options correctly', () => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      const expectedDataSource = [
        {
          description: 'Test Item 1',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 100,
          totalLaborHrs: 2.5,
          totalLaborCost: 100,
          laborCost: 50,
          laborHrs: 2.5,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
        {
          description: 'Test Item 2',
          totalCost: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          materialCost: 200,
          totalLaborHrs: 3.75,
          totalLaborCost: 150,
          laborCost: 75,
          laborHrs: 3.75,
          laborFactCost: 0,
          laborFactHrs: 0,
          indLaborCost: 0,
          indLaborHrs: 0,
          equipmentCost: 0,
          generalExpensesCost: 0,
          subContractorsCost: 0,
          quotesCost: 0,
          adjustementsCost: 0,
          overheadCost: 0,
          markupCost: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
      ] as BidBreakdownView[];
      expect(component.gridOptions.dataSource).toEqual(expectedDataSource);
      expect(component.gridOptions.stateStoring?.enabled).toBe(true);
      expect(component.gridOptions.stateStoring?.type).toBe('localStorage');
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
    it('should create unique storage key per user', () => {
      const userIds = ['user-1', 'user-2', 'user-3'];

      userIds.forEach((userId) => {
        jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue(userId);
        fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
        component.ngOnInit();
        expect(component.gridOptions.stateStoring?.storageKey).toBe(`bid-breakdown-grid-user-state-${userId}`);
      });
    });

    it('should handle special characters in userId', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('user@example.com');
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      expect(component.gridOptions.stateStoring?.storageKey).toBe('bid-breakdown-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('');
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
      expect(component.gridOptions.stateStoring?.storageKey).toBe('bid-breakdown-grid-user-state-');
    });
  });

  describe('export functionality', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
      component.ngOnInit();
    });

    it('should call export service when export callback is invoked', () => {
      // Setup mock grid instance
      component.mepGrid = {
        dxGrid: {
          instance: { exportToExcel: jest.fn() } as Partial<dxDataGrid>,
        } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith({
        gridInstance: component.mepGrid.dxGrid.instance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        currencySymbol: undefined,
      });
    });

    it('should not call export service if grid instance is not available', () => {
      component.mepGrid = null as unknown as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should not call export service if dxGrid is not available', () => {
      component.mepGrid = { dxGrid: undefined } as Partial<MEPGridComponent> as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should not call export service if dxGrid instance is not available', () => {
      component.mepGrid = {
        dxGrid: { instance: undefined } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should use computed estimate name from EstimatesApi', () => {
      component.mepGrid = {
        dxGrid: {
          instance: { exportToExcel: jest.fn() } as Partial<dxDataGrid>,
        } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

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
      component.mepGrid = {
        dxGrid: {
          instance: { exportToExcel: jest.fn() } as Partial<dxDataGrid>,
        } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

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
      component.mepGrid = {
        dxGrid: {
          instance: { exportToExcel: jest.fn() } as Partial<dxDataGrid>,
        } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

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
      component.mepGrid = {
        dxGrid: {
          instance: { exportToExcel: jest.fn() } as Partial<dxDataGrid>,
        } as Partial<DxDataGridComponent>,
      } as Partial<MEPGridComponent> as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          bidBreakdownName: '',
        })
      );
    });

    describe('Empty State Rendering', () => {
      it('should define noDataMessageTemplate', () => {
        expect(component.noDataMessageTemplate).toBeDefined();
      });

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
});
