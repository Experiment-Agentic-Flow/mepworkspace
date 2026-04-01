import { signal, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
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

  beforeEach(() => {
    mockColumnDefinition = MockService(BidBreakdownGridColumnDefinition, {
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
    expect(service.getDefaultView()).toEqual({
      id: 'bid-breakdown-default',
      name: 'All Columns',
      gridConfig: null,
      isDefaultView: true,
    });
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

    it('should translate tooltip text for download BidBreakdown button', () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Download bid breakdown');
      const gridOptions = service.getGridOptions();

      const exportButton = gridOptions.toolbarOptions.items?.find((item) => item.id === 'downloadBidBreakdown')!;
      expect(exportButton.tooltipText).toBe('Download bid breakdown');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(expect.stringContaining('export.downloadTooltip'));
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

    it('should order items as selectView, viewMenus, downloadBidBreakdown, allocateCost', () => {
      const gridOptions = service.getGridOptions();

      expect(gridOptions.toolbarOptions.items[0].id).toBe('selectView');
      expect(gridOptions.toolbarOptions.items[1].id).toBe('viewMenus');
      expect(gridOptions.toolbarOptions.items[2].id).toBe('downloadBidBreakdown');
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
