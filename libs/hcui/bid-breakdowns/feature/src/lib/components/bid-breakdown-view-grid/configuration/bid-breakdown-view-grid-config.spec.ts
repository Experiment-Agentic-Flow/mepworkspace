import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { MockService } from 'ng-mocks';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';
import { BidBreakdownViewGridConfig } from './bid-breakdown-view-grid-config';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

describe('BidBreakdownViewGridConfig', () => {
  let service: BidBreakdownViewGridConfig;
  let mockColumnDefinition: BidBreakdownViewGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;
  let mockTranslocoService: TranslocoService;

  const mockExportCallback = jest.fn();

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
      ],
    });

    service = TestBed.inject(BidBreakdownViewGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should return properly configured grid options', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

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
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should have toolbar options defined', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      expect(gridOptions.toolbarOptions).toBeDefined();
      expect(gridOptions.toolbarOptions.visible).toBe(true);
      expect(gridOptions.toolbarOptions.showColumnPicker).toBe(true);
      expect(gridOptions.toolbarOptions.columnPickerLocation).toBe('right');
    });

    it('should configure download BidBreakdown button toolbar item', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      expect(gridOptions.toolbarOptions.items).toBeDefined();
      expect(gridOptions.toolbarOptions.items).toHaveLength(1);

      const exportButton = gridOptions.toolbarOptions.items![0];
      expect(exportButton.id).toBe('download-bid-breakdown');
      expect(exportButton.dataProductId).toBe('downloadBidBreakdownButton');
      expect(exportButton.iconOnly).toBe(true);
      expect(exportButton.icon).toBe('download_line');
      expect(exportButton.templateCssClass).toBe('modus-icons modus-icons--outlined');
      expect(exportButton.disabled).toBe(false);
    });

    it('should translate tooltip text for download BidBreakdown button', () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Download bid breakdown');
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      const exportButton = gridOptions.toolbarOptions.items![0];
      expect(exportButton.tooltipText).toBe('Download bid breakdown');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(expect.stringContaining('export.downloadTooltip'));
    });

    it('should wire export callback to toolbar item click handler', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      const exportButton = gridOptions.toolbarOptions.items![0];
      expect(exportButton.itemClicked).toBe(mockExportCallback);

      // Verify the callback can be invoked
      exportButton.itemClicked!(null);
      expect(mockExportCallback).toHaveBeenCalledTimes(1);
    });

    it('should use modus-outlined icon style', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      const exportButton = gridOptions.toolbarOptions.items![0];
      expect(exportButton.templateCssClass).toContain('modus-icons');
      expect(exportButton.templateCssClass).toContain('modus-icons--outlined');
    });
  });

  describe('currency symbol', () => {
    it('should set currencySymbol based on region service', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      expect(mockRegionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalled();
      expect(gridOptions.currencySymbol).toBe('$');

      jest.spyOn(mockRegionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue('£');
      const gridOptionsWithPound = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      expect(gridOptionsWithPound.currencySymbol).toBe('£');
    });
  });

  describe('columns', () => {
    it('should retrieve and set columns from column definition service', () => {
      const gridOptions = service.getGridOptions(mockBidBreakdownViewData, mockExportCallback);

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
      expect(gridOptions.columns).toBeDefined();
      expect(gridOptions.columns).toBe(mockColumns);
    });
  });
});
