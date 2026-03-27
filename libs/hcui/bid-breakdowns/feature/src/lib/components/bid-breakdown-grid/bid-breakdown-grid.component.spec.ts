import { signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BID_BREAKDOWN_ROUTE_PATHS } from '@hcworkspace/hcui/bid-breakdowns/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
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
        stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
        filterRow: { visible: false, operationDescriptions: {} },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: true,
          showColumnPicker: true,
          reorderItems: { isDisabled: () => false },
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
  let mockTranslocoService: TranslocoService;

  const mockBidBreakdownViewData: BidBreakdownView[] = [
    {
      description: 'Test Item 1',
      total: 1000,
      totalPerQty: 10,
      quantity: 100,
      totalMaterialAndLabor: 800,
      material: 500,
      totalLaborHrs: 10.5,
      totalLabor: 300,
      labor: 250,
      laborHrs: 8.333,
      laborFact: 25,
      laborFactHrs: 0.833,
      indLabor: 25,
      indLaborHrs: 0.833,
      equipment: 50,
      genExp: 50,
      subcontractors: 0,
      quotes: 0,
      adjustments: 0,
      overhead: 75,
      markup: 75,
      materialPerQty: 5,
      totalLaborPerQty: 3,
      totalMaterialAndLaborPerQty: 8,
      equipmentPerQty: 0.5,
      genExpPerQty: 0.5,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0.75,
      markupPerQty: 0.75,
      adjustmentsPerQty: 0,
    },
    {
      description: 'Test Item 2',
      total: 500,
      totalPerQty: 5,
      quantity: 100,
      totalMaterialAndLabor: 400,
      material: 250,
      totalLaborHrs: 5.25,
      totalLabor: 150,
      labor: 125,
      laborHrs: 4.167,
      laborFact: 12.5,
      laborFactHrs: 0.416,
      indLabor: 12.5,
      indLaborHrs: 0.416,
      equipment: 25,
      genExp: 25,
      subcontractors: 0,
      quotes: 0,
      adjustments: 0,
      overhead: 37.5,
      markup: 37.5,
      materialPerQty: 2.5,
      totalLaborPerQty: 1.5,
      totalMaterialAndLaborPerQty: 4,
      equipmentPerQty: 0.25,
      genExpPerQty: 0.25,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0.375,
      markupPerQty: 0.375,
      adjustmentsPerQty: 0,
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

    mockTranslocoService = MockService(TranslocoService);
    spyOnAllFunctions(mockTranslocoService);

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
        { provide: TranslocoService, useValue: mockTranslocoService },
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
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate
      );
      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownViewData);
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
    });

    it('should pass download template to grid config', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        component.noDataMessageTemplate,
        component.downloadBidBreakdownTemplate
      );
    });

    [
      {
        description: 'empty data array',
        setupInput: () => fixture.componentRef.setInput('data', []),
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
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownViewData);

      const newData: BidBreakdownView[] = [
        {
          description: 'Test Item 3',
          total: 1500,
          totalPerQty: 15,
          quantity: 100,
          totalMaterialAndLabor: 1200,
          material: 750,
          totalLaborHrs: 15,
          totalLabor: 450,
          labor: 375,
          laborHrs: 12.5,
          laborFact: 37.5,
          laborFactHrs: 1.25,
          indLabor: 37.5,
          indLaborHrs: 1.25,
          equipment: 75,
          genExp: 75,
          subcontractors: 0,
          quotes: 0,
          adjustments: 0,
          overhead: 112.5,
          markup: 112.5,
          materialPerQty: 7.5,
          totalLaborPerQty: 4.5,
          totalMaterialAndLaborPerQty: 12,
          equipmentPerQty: 0.75,
          genExpPerQty: 0.75,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 1.125,
          markupPerQty: 1.125,
          adjustmentsPerQty: 0,
        },
      ];

      fixture.componentRef.setInput('data', newData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toBe(newData);
    });
  });

  describe('grid options', () => {
    it('should configure all grid options correctly', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownViewData);
      expect(component.gridOptions.stateStoring.enabled).toBe(true);
      expect(component.gridOptions.stateStoring.type).toBe('localStorage');
      expect(component.gridOptions.keyExpr).toBe('description');
      expect(component.gridOptions.toolbarOptions).toBeDefined();
      expect(component.gridOptions.toolbarOptions.visible).toBe(true);
      expect(component.gridOptions.toolbarOptions.showColumnPicker).toBe(true);
    });
  });

  describe('data input', () => {
    it('should accept BidBreakdownView array', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      expect(component.data()).toEqual(mockBidBreakdownViewData);
    });

    it('should maintain data reference integrity', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      const retrievedData = component.data();

      expect(retrievedData).toBe(mockBidBreakdownViewData);
    });
  });

  describe('user-specific storage', () => {
    it('should create unique storage key per user', () => {
      const userIds = ['user-1', 'user-2', 'user-3'];

      userIds.forEach((userId) => {
        jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue(userId);
        fixture.componentRef.setInput('data', mockBidBreakdownViewData);
        component.ngOnInit();

        expect(component.gridOptions.stateStoring.storageKey).toBe(`bid-breakdown-grid-user-state-${userId}`);
      });
    });

    it('should handle special characters in userId', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('user@example.com');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-');
    });
  });

  describe('export functionality', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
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
      component.mepGrid = { dxGrid: null } as Partial<MEPGridComponent> as MEPGridComponent;

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should not call export service if dxGrid instance is not available', () => {
      component.mepGrid = {
        dxGrid: { instance: null } as Partial<DxDataGridComponent>,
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
        fixture.componentRef.setInput('data', []);
        component.ngOnInit();

        expect(component.gridOptions.noDataInfoGraphic.messageTemplate).toBe(component.noDataMessageTemplate);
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
