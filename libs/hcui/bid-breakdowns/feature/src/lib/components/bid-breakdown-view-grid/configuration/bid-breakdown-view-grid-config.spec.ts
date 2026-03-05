import { signal, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';
import { BidBreakdownViewGridConfig } from './bid-breakdown-view-grid-config';

describe('BidBreakdownViewGridConfig', () => {
  let service: BidBreakdownViewGridConfig;
  let mockColumnDefinition: BidBreakdownViewGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;
  let mockTranslocoService: TranslocoService;
  let mockRouter: Router;

  const mockColumns = [
    { dataField: 'description', caption: 'Description' },
    { dataField: 'total', caption: 'Total' },
    { dataField: 'totalPerQty', caption: 'Total/Qty' },
    { dataField: 'quantity', caption: 'Quantity' },
    { dataField: 'totalMaterialAndLabor', caption: 'Total Material & Labor' },
    { dataField: 'material', caption: 'Material' },
    { dataField: 'totalLaborHrs', caption: 'Total Labor Hrs' },
    { dataField: 'totalLabor', caption: 'Total Labor' },
    { dataField: 'labor', caption: 'Labor' },
    { dataField: 'laborHrs', caption: 'Labor Hrs' },
    { dataField: 'laborFact', caption: 'Labor Fact' },
    { dataField: 'laborFactHrs', caption: 'Labor Fact Hrs' },
    { dataField: 'indLabor', caption: 'Ind Labor' },
    { dataField: 'indLaborHrs', caption: 'Ind Labor Hrs' },
    { dataField: 'equipment', caption: 'Equipment' },
    { dataField: 'genExp', caption: 'Gen Exp' },
    { dataField: 'subcontractors', caption: 'Subcontractors' },
    { dataField: 'quotes', caption: 'Quotes' },
    { dataField: 'adjustments', caption: 'Adjustments' },
    { dataField: 'overhead', caption: 'Overhead' },
    { dataField: 'markup', caption: 'Markup' },
    { dataField: 'materialPerQty', caption: 'Material/Qty' },
    { dataField: 'totalLaborPerQty', caption: 'Total Labor/Qty' },
    { dataField: 'totalMaterialAndLaborPerQty', caption: 'Total Material & Labor/Qty' },
    { dataField: 'equipmentPerQty', caption: 'Equipment/Qty' },
    { dataField: 'genExpPerQty', caption: 'Gen Exp/Qty' },
    { dataField: 'subcontractorsPerQty', caption: 'Subcontractors/Qty' },
    { dataField: 'quotesPerQty', caption: 'Quotes/Qty' },
    { dataField: 'overheadPerQty', caption: 'Overhead/Qty' },
    { dataField: 'markupPerQty', caption: 'Markup/Qty' },
    { dataField: 'adjustmentsPerQty', caption: 'Adjustments/Qty' },
  ];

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

  beforeEach(() => {
    mockColumnDefinition = MockService(BidBreakdownViewGridColumnDefinition, {
      getColumns: jest.fn(() => mockColumns),
    });
    spyOnAllFunctions(mockColumnDefinition);

    mockRegionService = MockService(RegionService, {
      getCurrencySymbolBasedOnRegion: jest.fn((region: Region) => '$'),
    });
    spyOnAllFunctions(mockRegionService);

    mockApplicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });
    spyOnAllFunctions(mockApplicationSettingsApi);

    mockTranslocoService = MockService(TranslocoService);
    spyOnAllFunctions(mockTranslocoService);

    mockRouter = MockService(Router);
    spyOnAllFunctions(mockRouter);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        BidBreakdownViewGridConfig,
        { provide: BidBreakdownViewGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: RegionService, useValue: mockRegionService },
        { provide: ApplicationSettingsApi, useValue: mockApplicationSettingsApi },
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: Router, useValue: mockRouter },
      ],
    });

    service = TestBed.inject(BidBreakdownViewGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should return properly configured grid options', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);

      expect(gridOptions).toBeDefined();
      expect(gridOptions.dataSource).toBeDefined();
      expect(gridOptions.dataSource).toBe(mockBidBreakdownViewData);
      expect(gridOptions.height).toBe('100%');
      expect(gridOptions.editing.allowUpdating).toBe(false);
      expect(gridOptions.sorting.mode).toBe('multiple');
      expect(gridOptions.scrolling.mode).toBe('virtual');
      expect(gridOptions.stateStoring.enabled).toBe(true);
      expect(gridOptions.stateStoring.type).toBe('localStorage');
    });
  });

  describe('toolbar options', () => {
    it('should have toolbar options defined', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);

      expect(gridOptions.toolbarOptions).toBeDefined();
      expect(gridOptions.toolbarOptions.visible).toBe(true);
      expect(gridOptions.toolbarOptions.showColumnPicker).toBe(true);
      expect(gridOptions.toolbarOptions.columnPickerLocation).toBe('right');
    });
  });

  describe('currency symbol', () => {
    it('should set currencySymbol based on region service', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);

      expect(mockRegionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalled();
      expect(gridOptions.currencySymbol).toBe('$');

      jest.spyOn(mockRegionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue('£');
      const gridOptionsWithPound = service.getGridOptions(mockBidBreakdownViewData);

      expect(gridOptionsWithPound.currencySymbol).toBe('£');
    });
  });

  describe('columns', () => {
    it('should retrieve and set columns from column definition service', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
      expect(gridOptions.columns).toBeDefined();
      expect(gridOptions.columns).toBe(mockColumns);
    });
  });

  describe('noDataInfoGraphic', () => {
    it('should have noDataInfoGraphic configured with translated title for template-based rendering', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);
      const transaltionSpy = jest.spyOn(mockTranslocoService, 'translate');

      expect(gridOptions.noDataInfoGraphic).toBeDefined();
      expect(gridOptions.noDataInfoGraphic.imageSrc).toBe('');
      expect(gridOptions.noDataInfoGraphic.message).toBe(''); // Message managed by component template
      expect(gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      expect(transaltionSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.noDataTitle');
    });

    [
      {
        scenario: 'no template is provided',
        template: undefined,
        shouldBeDefined: false,
      },
      {
        scenario: 'template is provided',
        template: {} as TemplateRef<any>,
        shouldBeDefined: true,
      },
    ].forEach(({ scenario, template, shouldBeDefined }) => {
      it(`should handle messageTemplate when ${scenario}`, () => {
        const gridOptions = template
          ? service.getGridOptions(mockBidBreakdownViewData, template)
          : service.getGridOptions(mockBidBreakdownViewData);

        if (shouldBeDefined) {
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBeDefined();
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBe(template);
        } else {
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBeUndefined();
        }
      });
    });
  });

  describe('toolbar items', () => {
    it('should have toolbar items array defined', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);

      expect(gridOptions.toolbarOptions.items).toBeDefined();
      expect(gridOptions.toolbarOptions.items.length).toEqual(1);
      expect(Array.isArray(gridOptions.toolbarOptions.items)).toBe(true);
    });

    it('should have allocate cost button configured with translations and navigation', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData);
      const allocateCostButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'allocateCost');

      expect(allocateCostButton).toBeDefined();
      expect(allocateCostButton?.id).toBe('allocateCost');
      expect(allocateCostButton?.visible).toBe(true);
      expect(allocateCostButton?.templateCssClass).toBe('theme-button-primary-outline');

      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownViewGrid.allocateCost'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownViewGrid.allocateCostTooltip'
      );

      const navigateSpy = jest.spyOn(mockRouter, 'navigate');
      allocateCostButton?.itemClicked!({});

      expect(navigateSpy).toHaveBeenCalledWith(['/estimate-closeout/cost-allocation']);
    });
  });
});
