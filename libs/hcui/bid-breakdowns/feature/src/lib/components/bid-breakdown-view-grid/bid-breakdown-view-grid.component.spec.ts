import { Injectable, signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownViewGridComponent } from './bid-breakdown-view-grid.component';
import { BidBreakdownViewGridConfig } from './configuration/bid-breakdown-view-grid-config';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-view-grid.component');

@Injectable()
class MockBidBreakdownViewGridConfig {
  getGridOptions = jest.fn(
    (data: BidBreakdownView[], messageTemplate?: TemplateRef<any>) =>
      ({
        dataSource: data,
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

describe('BidBreakdownViewGridComponent', () => {
  let component: BidBreakdownViewGridComponent;
  let fixture: ComponentFixture<BidBreakdownViewGridComponent>;
  let mockGridConfig: MockBidBreakdownViewGridConfig;
  let mockAuthenticateApi: AuthenticateApi;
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

    mockTranslocoService = MockService(TranslocoService);
    spyOnAllFunctions(mockTranslocoService);

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownViewGridComponent,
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
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    })
      .overrideComponent(BidBreakdownViewGridComponent, {
        set: {
          providers: [{ provide: BidBreakdownViewGridConfig, useClass: MockBidBreakdownViewGridConfig }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownViewGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(
      BidBreakdownViewGridConfig
    ) as unknown as MockBidBreakdownViewGridConfig;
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
        mockBidBreakdownViewData,
        component.noDataMessageTemplate
      );
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-test-user-123');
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

        expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(expectedData, component.noDataMessageTemplate);
        expect(component.gridOptions).toBeDefined();
      });
    });

    it('should update grid options when data input changes', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      const firstCallArgs = mockGridConfig.getGridOptions.mock.calls[0][0];
      expect(firstCallArgs).toBe(mockBidBreakdownViewData);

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

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(newData, component.noDataMessageTemplate);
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

        expect(component.gridOptions.stateStoring.storageKey).toBe(`bid-breakdown-view-grid-user-state-${userId}`);
      });
    });

    it('should handle special characters in userId', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('user@example.com');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-');
    });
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
