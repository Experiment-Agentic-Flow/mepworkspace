import { signal, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './bid-breakdown-grid-config';

describe('BidBreakdownGridConfig', () => {
  let service: BidBreakdownGridConfig;
  let mockColumnDefinition: BidBreakdownGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;
  let mockTranslocoService: TranslocoService;
  let mockRouter: Router;

  const mockColumns: MEPColumnOptions[] = [
    { dataField: 'description', caption: 'Description', dataType: 'string' },
    { dataField: 'totalCost', caption: 'Total', dataType: 'number' },
    { dataField: 'totalPerQty', caption: 'Total/Qty', dataType: 'number' },
    { dataField: 'quantity', caption: 'Quantity', dataType: 'number' },
    { dataField: 'totalMaterialAndLabor', caption: 'Total Material & Labor', dataType: 'number' },
    { dataField: 'materialCost', caption: 'Material', dataType: 'number' },
    { dataField: 'totalLaborHrs', caption: 'Total Labor Hrs', dataType: 'number' },
    { dataField: 'totalLaborCost', caption: 'Total Labor', dataType: 'number' },
    { dataField: 'laborCost', caption: 'Labor', dataType: 'number' },
    { dataField: 'laborHrs', caption: 'Labor Hrs', dataType: 'number' },
    { dataField: 'laborFactCost', caption: 'Labor Fact', dataType: 'number' },
    { dataField: 'laborFactHrs', caption: 'Labor Fact Hrs', dataType: 'number' },
    { dataField: 'indLaborCost', caption: 'Ind Labor', dataType: 'number' },
    { dataField: 'indLaborHrs', caption: 'Ind Labor Hrs', dataType: 'number' },
    { dataField: 'equipmentCost', caption: 'Equipment', dataType: 'number' },
    { dataField: 'generalExpensesCost', caption: 'Gen Exp', dataType: 'number' },
    { dataField: 'subContractorsCost', caption: 'Subcontractors', dataType: 'number' },
    { dataField: 'quotesCost', caption: 'Quotes', dataType: 'number' },
    { dataField: 'adjustementsCost', caption: 'Adjustments', dataType: 'number' },
    { dataField: 'overheadCost', caption: 'Overhead', dataType: 'number' },
    { dataField: 'markupCost', caption: 'Markup', dataType: 'number' },
    { dataField: 'materialPerQty', caption: 'Material/Qty', dataType: 'number' },
    { dataField: 'totalLaborPerQty', caption: 'Total Labor/Qty', dataType: 'number' },
    { dataField: 'totalMaterialAndLaborPerQty', caption: 'Total Material & Labor/Qty', dataType: 'number' },
    { dataField: 'equipmentPerQty', caption: 'Equipment/Qty', dataType: 'number' },
    { dataField: 'genExpPerQty', caption: 'Gen Exp/Qty', dataType: 'number' },
    { dataField: 'subcontractorsPerQty', caption: 'Subcontractors/Qty', dataType: 'number' },
    { dataField: 'quotesPerQty', caption: 'Quotes/Qty', dataType: 'number' },
    { dataField: 'overheadPerQty', caption: 'Overhead/Qty', dataType: 'number' },
    { dataField: 'markupPerQty', caption: 'Markup/Qty', dataType: 'number' },
    { dataField: 'adjustmentsPerQty', caption: 'Adjustments/Qty', dataType: 'number' },
  ];

  beforeEach(() => {
    mockColumnDefinition = MockService(BidBreakdownGridColumnDefinition, {
      getColumns: jest.fn<MEPColumnOptions[], []>(() => mockColumns),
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
        BidBreakdownGridConfig,
        { provide: BidBreakdownGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: RegionService, useValue: mockRegionService },
        { provide: ApplicationSettingsApi, useValue: mockApplicationSettingsApi },
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: Router, useValue: mockRouter },
      ],
    });

    service = TestBed.inject(BidBreakdownGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the default bid breakdown view', () => {
    jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('All active properties');

    expect(service.getDefaultView()).toEqual({
      id: 'bid-breakdown-default',
      name: 'All active properties',
      gridConfig: null,
      isDefaultView: true,
    });
    expect(mockTranslocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.views.allActiveProperties');
  });

  describe('getGridOptions', () => {
    it('should return properly configured grid options', () => {
      const gridOptions = service.getGridOptions();
      expect(gridOptions).toBeDefined();
      expect(gridOptions.height).toBe('100%');
      expect(gridOptions.editing.allowUpdating).toBe(false);
      expect(gridOptions.sorting.mode).toBe('multiple');
      expect(gridOptions.scrolling.mode).toBe('virtual');
      expect(gridOptions.stateStoring.enabled).toBe(true);
      expect(gridOptions.stateStoring.type).toBe('custom');
    });

    it('should wire custom load and save callbacks when provided', async () => {
      const customLoad = jest.fn().mockResolvedValue({ columns: [] });
      const customSave = jest.fn();

      const gridOptions = service.getGridOptions(undefined, null, null, null, customLoad, customSave);
      await gridOptions.stateStoring.customLoad?.();
      gridOptions.stateStoring.customSave?.({ id: 'grid-state' });

      expect(gridOptions.stateStoring.type).toBe('custom');
      expect(customLoad).toHaveBeenCalled();
      expect(customSave).toHaveBeenCalledWith({ id: 'grid-state' });
    });
  });

  describe('toolbar options', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should have toolbar options defined', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions).toBeDefined();
      expect(gridOptions.toolbarOptions.visible).toBe(true);
      expect(gridOptions.toolbarOptions.showColumnPicker).toBe(true);
      expect(gridOptions.toolbarOptions.columnPickerLocation).toBe('right');
    });

    it('should configure download BidBreakdown button toolbar item', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions.items).toBeDefined();
      expect(gridOptions.toolbarOptions.items).toHaveLength(4);

      const exportButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.id).toBe('downloadBidBreakdown');
      expect(exportButton.dataProductId).toBe('downloadBidBreakdownButton');
      expect(exportButton.template).toBe('customHtmlAction');
      expect(exportButton.htmlTemplateRef).toBeNull();
      expect(exportButton.disabled).toBe(false);
    });

    it('should configure tooltip text and target selector for download BidBreakdown button', () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Download bid breakdown');
      const gridOptions = service.getGridOptions();

      const exportButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.tooltipText).toBe('Download bid breakdown');
      expect(exportButton.tooltipTargetSelector).toBe('#downloadBidBreakdownButton');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.export.downloadTooltip');
    });

    it('should set htmlTemplateRef on toolbar item when a template is provided', () => {
      const mockTemplate = {} as TemplateRef<unknown>;
      const gridOptions = service.getGridOptions(undefined, mockTemplate);

      const exportButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.htmlTemplateRef).toBe(mockTemplate);
    });

    it('should use custom html toolbar template for local icon rendering', () => {
      const gridOptions = service.getGridOptions();

      const exportButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.template).toBe('customHtmlAction');
      expect(exportButton.htmlTemplateRef).toBeNull();
    });
  });

  describe('currency symbol', () => {
    it('should set currencySymbol based on region service', () => {
      const gridOptions = service.getGridOptions();

      expect(mockRegionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalled();
      expect(gridOptions.currencySymbol).toBe('$');

      jest.spyOn(mockRegionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue('£');
      const gridOptionsWithPound = service.getGridOptions();

      expect(gridOptionsWithPound.currencySymbol).toBe('£');
    });
  });

  describe('columns', () => {
    it('should retrieve and set columns from column definition service', () => {
      const gridOptions = service.getGridOptions();

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
      expect(gridOptions.columns).toBeDefined();
      expect(gridOptions.columns).toBe(mockColumns);
    });
  });

  describe('summary totals', () => {
    it('should include summary configuration in grid options', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.summary).toBeDefined();
      expect(gridOptions.summary.totalItems).toBeDefined();
    });

    it('should create three summary rows for each numeric column plus three labels', () => {
      const gridOptions = service.getGridOptions();
      const numericColumns = mockColumns.filter((column) => column.dataType === 'number');
      const expectedSummaryItems = numericColumns.length * 3 + 3;

      expect(gridOptions.summary?.totalItems).toHaveLength(expectedSummaryItems);
    });

    it('should return placeholder zero for all numeric summary values', () => {
      const gridOptions = service.getGridOptions();
      const valueItems = gridOptions.summary?.totalItems?.filter((item) => item.name?.includes('_')) ?? [];

      valueItems.forEach((item) => {
        expect(item.customizeText({ value: 42, valueText: '42' })).toBe('0');
      });
    });

    it('should use translated labels for revised totals, remainder and final price', () => {
      jest.spyOn(mockTranslocoService, 'translate').mockImplementation((key: string) => key);
      const gridOptions = service.getGridOptions();

      const labelItems = gridOptions.summary?.totalItems?.filter((item) => item.name?.endsWith('Label')) ?? [];

      expect(labelItems).toHaveLength(3);
      expect(labelItems[0].customizeText({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.revisedTotals');
      expect(labelItems[1].customizeText({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.remainder');
      expect(labelItems[2].customizeText({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.finalPrice');
    });
  });

  describe('noDataInfoGraphic', () => {
    it('should have noDataInfoGraphic configured with translated title for template-based rendering', () => {
      const gridOptions = service.getGridOptions();
      const transaltionSpy = jest.spyOn(mockTranslocoService, 'translate');

      expect(gridOptions.noDataInfoGraphic).toBeDefined();
      expect(gridOptions.noDataInfoGraphic.imageSrc).toBe('');
      expect(gridOptions.noDataInfoGraphic.message).toBe(''); // Message managed by component template
      expect(gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      expect(transaltionSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.noDataTitle');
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
          ? service.getGridOptions(template, undefined as TemplateRef<any>)
          : service.getGridOptions(undefined, undefined as TemplateRef<any>);

        if (shouldBeDefined) {
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBeDefined();
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBe(template);
        } else {
          expect(gridOptions.noDataInfoGraphic.messageTemplate).toBeUndefined();
        }
      });
    });

    it('should enable showContextMenu', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.showContextMenu).toBe(true);
    });

    it('should enable showSortMenuItems', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.showSortMenuItems).toBe(true);
    });
  });

  describe('toolbar items', () => {
    it('should have toolbar items array defined', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions.items).toBeDefined();
      expect(gridOptions.toolbarOptions.items.length).toEqual(4);
      expect(Array.isArray(gridOptions.toolbarOptions.items)).toBe(true);
    });

    it('should order items as downloadBidBreakdown, selectView, viewMenus, allocateCost', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions.items[0].id).toBe('downloadBidBreakdown');
      expect(gridOptions.toolbarOptions.items[1].id).toBe('selectView');
      expect(gridOptions.toolbarOptions.items[2].id).toBe('viewMenus');
      expect(gridOptions.toolbarOptions.items[3].id).toBe('allocateCost');
    });

    it('should have allocate cost button configured with translations and navigation', () => {
      const gridOptions = service.getGridOptions();
      const allocateCostButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'allocateCost');

      expect(allocateCostButton).toBeDefined();
      expect(allocateCostButton?.id).toBe('allocateCost');
      expect(allocateCostButton?.visible).toBe(true);
      expect(allocateCostButton?.templateCssClass).toBe('theme-button-primary-outline');

      expect(mockTranslocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.allocateCost');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownGrid.allocateCostTooltip'
      );

      const navigateSpy = jest.spyOn(mockRouter, 'navigate');
      expect(allocateCostButton?.itemClicked).toBeDefined();
      allocateCostButton!.itemClicked({});

      expect(navigateSpy).toHaveBeenCalledWith(['/estimate-closeout/cost-allocation']);
    });
  });
});
