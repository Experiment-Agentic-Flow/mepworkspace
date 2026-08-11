import { signal, TemplateRef, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './bid-breakdown-grid-config';

describe('BidBreakdownGridConfig', () => {
  let service: BidBreakdownGridConfig;
  let mockColumnDefinition: BidBreakdownGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;
  let mockTranslocoService: TranslocoService;
  let mockTranslocoLocaleService: TranslocoLocaleService;
  let mockRouter: Router;
  let mockFeatureFlagsApi: FeatureFlagsApi;
  let phase2EnabledSignal: WritableSignal<boolean>;

  const nonCurrencyFields = new Set([
    'quantity',
    'totalLaborHrs',
    'laborHrs',
    'laborFactHrs',
    'indLaborHrs',
    'unitPrice',
  ]);

  const mockColumns: MEPColumnOptions[] = [
    { dataField: 'description', caption: 'Description', dataType: 'string' },
    { dataField: 'totalCost', caption: 'Total', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'totalPerQty', caption: 'Total/Qty', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'quantity', caption: 'Quantity', dataType: 'number' },
    { dataField: 'materialCost', caption: 'Material', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'totalLaborHrs', caption: 'Total Labor Hrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
    {
      dataField: 'totalLaborCost',
      caption: 'Total Labor',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'laborCost', caption: 'Labor', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'laborHrs', caption: 'Labor Hrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
    { dataField: 'laborFactCost', caption: 'Labor Fact', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'laborFactHrs', caption: 'Labor Fact Hrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
    { dataField: 'indLaborCost', caption: 'Ind Labor', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'indLaborHrs', caption: 'Ind Labor Hrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
    { dataField: 'equipmentCost', caption: 'Equipment', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    {
      dataField: 'generalExpensesCost',
      caption: 'Gen Exp',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    {
      dataField: 'subContractorsCost',
      caption: 'Subcontractors',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'quotesCost', caption: 'Quotes', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    {
      dataField: 'adjustmentsCost',
      caption: 'Adjustments',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'overheadCost', caption: 'Overhead', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    { dataField: 'markupCost', caption: 'Markup', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    {
      dataField: 'materialPerQty',
      caption: 'Material/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    {
      dataField: 'totalLaborPerQty',
      caption: 'Total Labor/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    {
      dataField: 'equipmentPerQty',
      caption: 'Equipment/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    {
      dataField: 'generalExpensesPerQty',
      caption: 'Gen Exp/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    {
      dataField: 'subContractorsPerQty',
      caption: 'Subcontractors/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'quotesPerQty', caption: 'Quotes/Qty', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    {
      dataField: 'overheadPerQty',
      caption: 'Overhead/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'markupPerQty', caption: 'Markup/Qty', dataType: 'number', headerCellTemplate: 'currencyHeaderCell' },
    {
      dataField: 'adjustmentsPerQty',
      caption: 'Adjustments/Qty',
      dataType: 'number',
      headerCellTemplate: 'currencyHeaderCell',
    },
    { dataField: 'unitPrice', caption: 'Unit Price', dataType: 'number', cellTemplate: 'precisionThreeCell' },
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

    mockTranslocoLocaleService = MockService(TranslocoLocaleService, {
      localizeNumber: jest.fn((value: number, type: string, locale: string | undefined, options: any) => {
        const decimals = options?.minimumFractionDigits ?? 2;
        return value.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }),
    });
    spyOnAllFunctions(mockTranslocoLocaleService);

    mockRouter = MockService(Router);
    spyOnAllFunctions(mockRouter);

    phase2EnabledSignal = signal(true);
    mockFeatureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn(() => phase2EnabledSignal),
    });
    spyOnAllFunctions(mockFeatureFlagsApi);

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
        { provide: TranslocoLocaleService, useValue: mockTranslocoLocaleService },
        { provide: Router, useValue: mockRouter },
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi },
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
      expect(gridOptions.editing?.allowUpdating).toBe(false);
      expect(gridOptions.sorting?.mode).toBe('multiple');
      expect(gridOptions.scrolling?.mode).toBe('virtual');
      expect(gridOptions.stateStoring?.enabled).toBe(true);
      expect(gridOptions.stateStoring?.type).toBe('custom');
    });

    it('should configure master-detail template and keyExpr for hierarchical rows', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.masterDetail).toEqual({ enabled: true, template: 'bidBreakdownItemGridTemplate' });
      expect(gridOptions.keyExpr).toBe('id');
    });

    it('should wire custom load and save callbacks when provided', async () => {
      const customLoad = jest.fn().mockResolvedValue({ columns: [] });
      const customSave = jest.fn();

      const gridOptions = service.getGridOptions(undefined, null, null, null, customLoad, customSave);
      await gridOptions.stateStoring?.customLoad?.();
      gridOptions.stateStoring?.customSave?.({ id: 'grid-state' });

      expect(gridOptions.stateStoring?.type).toBe('custom');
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
      expect(gridOptions.toolbarOptions?.visible).toBe(true);
      expect(gridOptions.toolbarOptions?.showColumnPicker).toBe(true);
      expect(gridOptions.toolbarOptions?.columnPickerLocation).toBe('right');
    });

    it('should configure download BidBreakdown button toolbar item', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions?.items).toBeDefined();
      expect(gridOptions.toolbarOptions?.items).toHaveLength(4);

      const exportButton = gridOptions.toolbarOptions?.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.id).toBe('downloadBidBreakdown');
      expect(exportButton.dataProductId).toBe('downloadBidBreakdownButton');
      expect(exportButton.template).toBe('customHtmlAction');
      expect(exportButton.htmlTemplateRef).toBeNull();
      expect(exportButton.disabled).toBe(false);
    });

    it('should configure tooltip text and target selector for download BidBreakdown button', () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Download bid breakdown');
      const gridOptions = service.getGridOptions();

      const exportButton = gridOptions.toolbarOptions?.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.tooltipText).toBe('Download bid breakdown');
      expect(exportButton.tooltipTargetSelector).toBe('#downloadBidBreakdownButton');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.export.downloadTooltip');
    });

    it('should set htmlTemplateRef on toolbar item when a template is provided', () => {
      const mockTemplate = {} as TemplateRef<unknown>;
      const gridOptions = service.getGridOptions(undefined, mockTemplate);

      const exportButton = gridOptions.toolbarOptions?.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.htmlTemplateRef).toBe(mockTemplate);
    });

    it('should use custom html toolbar template for local icon rendering', () => {
      const gridOptions = service.getGridOptions();

      const exportButton = gridOptions.toolbarOptions?.items?.find((item) => item.id === 'downloadBidBreakdown')!;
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
      expect(gridOptions.summary?.totalItems).toBeDefined();
    });

    describe('when TruEst_EditBidBreakdownSettings_Phase2 feature flag is enabled', () => {
      beforeEach(() => {
        phase2EnabledSignal.set(true);
      });

      const getDataField = (itemName: string) => itemName.substring(itemName.indexOf('_') + 1);

      const getValueItems = () => {
        const gridOptions = service.getGridOptions();
        return gridOptions.summary?.totalItems?.filter((item) => item.name?.includes('_')) ?? [];
      };
      it('should display empty string for currency columns when value is undefined', () => {
        const currencyItems = getValueItems().filter((item) => !nonCurrencyFields.has(getDataField(item.name!)));

        expect(currencyItems.length).toBeGreaterThan(0);
        currencyItems.forEach((item) => {
          expect(item.customizeText?.({ value: undefined, valueText: '' })).toBe('');
        });
      });

      it('should display empty string for currency columns when value is 0', () => {
        const currencyItems = getValueItems().filter((item) => !nonCurrencyFields.has(getDataField(item.name!)));

        expect(currencyItems.length).toBeGreaterThan(0);
        currencyItems.forEach((item) => {
          expect(item.customizeText?.({ value: 0, valueText: '0' })).toBe('');
        });
      });

      it('should include currency symbol for currency columns with a value', () => {
        const currencyItems = getValueItems().filter((item) => !nonCurrencyFields.has(getDataField(item.name!)));

        expect(currencyItems.length).toBeGreaterThan(0);
        currencyItems.forEach((item) => {
          expect(item.customizeText?.({ value: 42, valueText: '42' })).toBe('$42.00');
        });
      });

      it('should not include currency symbol for non-currency columns', () => {
        const nonCurrencyItems = getValueItems().filter((item) => nonCurrencyFields.has(getDataField(item.name!)));

        expect(nonCurrencyItems.length).toBeGreaterThan(0);
        nonCurrencyItems.forEach((item) => {
          expect(item.customizeText?.({ value: 42, valueText: '42' })).not.toContain('$');
        });
      });

      it('should format non-currency precisionThreeCell columns with 3 decimals and no currency symbol', () => {
        const hrsFields = new Set(['totalLaborHrs', 'laborHrs', 'laborFactHrs', 'indLaborHrs', 'unitPrice']);
        const hrsItems = getValueItems().filter((item) => hrsFields.has(getDataField(item.name!)));

        expect(hrsItems.length).toBeGreaterThan(0);
        hrsItems.forEach((item) => {
          expect(item.customizeText?.({ value: undefined, valueText: '' })).toBe('');
          expect(item.customizeText?.({ value: 0, valueText: '0' })).toBe('');
          expect(item.customizeText?.({ value: 42, valueText: '42' })).toBe('42.000');
        });
      });

      it('should format non-currency precisionTwoCell columns with 2 decimals and no currency symbol', () => {
        const quantityItems = getValueItems().filter((item) => getDataField(item.name!) === 'quantity');

        expect(quantityItems.length).toBeGreaterThan(0);
        quantityItems.forEach((item) => {
          expect(item.customizeText?.({ value: undefined, valueText: '' })).toBe('');
          expect(item.customizeText?.({ value: 0, valueText: '0' })).toBe('');
          expect(item.customizeText?.({ value: 42, valueText: '42' })).toBe('42.00');
        });
      });

      it('should use translated labels for revised totals, remainder and final price', () => {
        jest.spyOn(mockTranslocoService, 'translate').mockImplementation((key: any) => key as string);
        const gridOptions = service.getGridOptions();

        const labelItems = gridOptions.summary?.totalItems?.filter((item) => item.name?.endsWith('Label')) ?? [];

        expect(labelItems).toHaveLength(3);
        expect(labelItems[0].customizeText?.({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.revisedTotals');
        expect(labelItems[1].customizeText?.({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.remainder');
        expect(labelItems[2].customizeText?.({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.finalPrice');
      });

      it.each(['revisedTotals', 'remainder', 'finalPrice'])(
        'should name the %s row value items with the %s_ prefix',
        (rowKey) => {
          const gridOptions = service.getGridOptions();
          const valueItems =
            gridOptions.summary?.totalItems?.filter((item) => item.name?.startsWith(`${rowKey}_`)) ?? [];
          const numericColumns = mockColumns.filter((column) => column.dataType === 'number');

          expect(valueItems).toHaveLength(numericColumns.length);
        }
      );
    });

    describe('when TruEst_EditBidBreakdownSettings_Phase2 feature flag is disabled', () => {
      beforeEach(() => {
        phase2EnabledSignal.set(false);
      });

      it('should create only one summary row for each numeric column plus one label', () => {
        const gridOptions = service.getGridOptions();
        const numericColumns = mockColumns.filter((column) => column.dataType === 'number');
        const expectedSummaryItems = numericColumns.length + 1;

        expect(gridOptions.summary?.totalItems).toHaveLength(expectedSummaryItems);
      });

      it('should only include the totals label', () => {
        jest.spyOn(mockTranslocoService, 'translate').mockImplementation((key: any) => key as string);
        const gridOptions = service.getGridOptions();

        const labelItems = gridOptions.summary?.totalItems?.filter((item) => item.name?.endsWith('Label')) ?? [];

        expect(labelItems).toHaveLength(1);
        expect(labelItems[0].customizeText?.({})).toBe('bidBreakdownFeature.bidBreakdownGrid.totals.totals');
      });

      it('should not include remainder or finalPrice summary rows', () => {
        const gridOptions = service.getGridOptions();
        const remainderItems =
          gridOptions.summary?.totalItems?.filter((item) => item.name?.startsWith('remainder')) ?? [];
        const finalPriceItems =
          gridOptions.summary?.totalItems?.filter((item) => item.name?.startsWith('finalPrice')) ?? [];

        expect(remainderItems).toHaveLength(0);
        expect(finalPriceItems).toHaveLength(0);
      });

      it('should name the totals row value items with the totals_ prefix', () => {
        const gridOptions = service.getGridOptions();
        const valueItems = gridOptions.summary?.totalItems?.filter((item) => item.name?.startsWith('totals_')) ?? [];
        const numericColumns = mockColumns.filter((column) => column.dataType === 'number');

        expect(valueItems).toHaveLength(numericColumns.length);
      });
    });
  });

  describe('noDataInfoGraphic', () => {
    it('should have noDataInfoGraphic configured with translated title for template-based rendering', () => {
      const gridOptions = service.getGridOptions();
      const transaltionSpy = jest.spyOn(mockTranslocoService, 'translate');

      expect(gridOptions.noDataInfoGraphic).toBeDefined();
      expect(gridOptions.noDataInfoGraphic?.imageSrc).toBe('');
      expect(gridOptions.noDataInfoGraphic?.message).toBe(''); // Message managed by component template
      expect(gridOptions.noDataInfoGraphic?.showOnlyOnInitialLoad).toBe(false);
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
          ? service.getGridOptions(template, undefined as unknown as TemplateRef<any>)
          : service.getGridOptions(undefined, undefined as unknown as TemplateRef<any>);

        if (shouldBeDefined) {
          expect(gridOptions.noDataInfoGraphic?.messageTemplate).toBeDefined();
          expect(gridOptions.noDataInfoGraphic?.messageTemplate).toBe(template);
        } else {
          expect(gridOptions.noDataInfoGraphic?.messageTemplate).toBeUndefined();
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

      expect(gridOptions.toolbarOptions?.items).toBeDefined();
      expect(gridOptions.toolbarOptions?.items?.length).toEqual(4);
      expect(Array.isArray(gridOptions.toolbarOptions?.items)).toBe(true);
    });

    it('should order items as downloadBidBreakdown, selectView, viewMenus, allocateCost', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions?.items[0].id).toBe('downloadBidBreakdown');
      expect(gridOptions.toolbarOptions?.items?.[1].id).toBe('selectView');
      expect(gridOptions.toolbarOptions?.items?.[2].id).toBe('viewMenus');
      expect(gridOptions.toolbarOptions?.items?.[3].id).toBe('allocateCost');
    });

    it('should have allocate cost button configured with translations and navigation', () => {
      const gridOptions = service.getGridOptions();
      const allocateCostButton = gridOptions.toolbarOptions?.items?.find((item) => item.id === 'allocateCost');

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

  describe('Number formatting through summary customizeText', () => {
    beforeEach(() => {
      phase2EnabledSignal.set(false);
    });

    [
      {
        description: 'should format number with comma separator',
        summaryItemName: 'totals_totalCost',
        value: 24995.63,
        expected: '$24,995.63',
      },
      {
        description: 'should handle zero value',
        summaryItemName: 'totals_totalCost',
        value: 0,
        expected: '',
      },
      {
        description: 'should handle negative values',
        summaryItemName: 'totals_totalCost',
        value: -1234.56,
        expected: /\$-1,234\.56/,
      },
      {
        description: 'should respect decimal precision for precisionThreeCell',
        summaryItemName: 'totals_totalLaborHrs',
        value: 1234.5678,
        expected: '1,234.568',
      },
      {
        description: 'should not show separator for values < 1000',
        summaryItemName: 'totals_totalCost',
        value: 999.99,
        expected: '$999.99',
      },
      {
        description: 'should format large values with multiple separators',
        summaryItemName: 'totals_totalCost',
        value: 1234567.89,
        expected: '$1,234,567.89',
      },
    ].forEach(({ description, summaryItemName, value, expected }) => {
      it(description, () => {
        const gridOptions = service.getGridOptions();
        const summaryItems = gridOptions.summary?.totalItems ?? [];
        const summaryItem = summaryItems.find((item) => item.name === summaryItemName);

        const result = summaryItem!.customizeText!({ value, valueText: '' });

        if (expected instanceof RegExp) {
          expect(result).toMatch(expected);
        } else {
          expect(result).toBe(expected);
        }
      });
    });

    it('should call translocoLocaleService.localizeNumber with correct parameters', () => {
      const gridOptions = service.getGridOptions();
      const summaryItems = gridOptions.summary?.totalItems ?? [];
      const totalItem = summaryItems.find((item) => item.name === 'totals_totalCost');

      totalItem!.customizeText!({ value: 24995.63, valueText: '' });

      expect(mockTranslocoLocaleService.localizeNumber).toHaveBeenCalledWith(24995.63, 'decimal', undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    });
  });
});
