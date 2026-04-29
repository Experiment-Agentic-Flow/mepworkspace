import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { BidBreakdownDefinitionsGridColumnDefinition } from './bid-breakdown-definitions-grid-column-definition';
import { BidBreakdownDefinitionsGridConfig } from './bid-breakdown-definitions-grid-config';

describe('BidBreakdownDefinitionsGridConfig', () => {
  let service: BidBreakdownDefinitionsGridConfig;
  let mockDataSource: DataSource;
  let mockColumnDefinition: BidBreakdownDefinitionsGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;
  let mockTranslocoService: TranslocoService;

  beforeEach(() => {
    mockColumnDefinition = MockService(BidBreakdownDefinitionsGridColumnDefinition, {
      getColumns: jest.fn(() => [
        { dataField: 'name', caption: 'Name' },
        { dataField: 'unallocatedCost', caption: 'Unallocated Cost' },
        { dataField: 'groupedBy', caption: 'Grouped By' },
        { dataField: 'roundTotal', caption: 'Round Total' },
        { dataField: 'autoAllocationMethod', caption: 'Auto Allocation Method' },
      ]),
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

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownDefinitionsGridConfig,
        { provide: BidBreakdownDefinitionsGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: RegionService, useValue: mockRegionService },
        { provide: ApplicationSettingsApi, useValue: mockApplicationSettingsApi },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    });

    service = TestBed.inject(BidBreakdownDefinitionsGridConfig);

    mockDataSource = new DataSource({
      store: new ArrayStore({
        key: 'name',
        data: [],
      }),
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should set height to 100%', () => {
      const options = service.getGridOptions();

      expect(options.height).toBe('100%');
    });

    it('should configure editing as disabled', () => {
      const options = service.getGridOptions();

      expect(options.editing).toBeDefined();
      expect(options.editing.allowUpdating).toBe(false);
    });

    it('should configure multiple sorting', () => {
      const options = service.getGridOptions();

      expect(options.sorting).toBeDefined();
      expect(options.sorting.mode).toBe('multiple');
    });

    it('should configure virtual scrolling', () => {
      const options = service.getGridOptions();

      expect(options.scrolling).toBeDefined();
      expect(options.scrolling.mode).toBe('virtual');
      expect(options.scrolling.showScrollbar).toBe('always');
      expect(options.scrolling.rowRenderingMode).toBe('virtual');
    });

    it('should configure state storing', () => {
      const options = service.getGridOptions();

      expect(options.stateStoring).toBeDefined();
      expect(options.stateStoring.enabled).toBe(true);
      expect(options.stateStoring.type).toBe('localStorage');
    });

    it('should set currency symbol based on region', () => {
      const options = service.getGridOptions();

      expect(options.currencySymbol).toBe('$');
      expect(mockRegionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith('US');
    });

    it('should get columns from column definition service', () => {
      service.getGridOptions();

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
    });

    it('should include columns in grid options', () => {
      const options = service.getGridOptions();

      expect(options.columns).toBeDefined();
      expect(options.columns.length).toBe(5);
    });

    it('should configure noDataInfoGraphic with translated empty-state title and body', () => {
      jest
        .spyOn(mockTranslocoService, 'translate')
        .mockReturnValueOnce('No Bid Breakdowns')
        .mockReturnValueOnce('Bid breakdowns are currently not supported within this estimate.');
      const options = service.getGridOptions();

      expect(options.noDataInfoGraphic).toBeDefined();
      expect(options.noDataInfoGraphic.imageSrc).toBe('');
      expect(options.noDataInfoGraphic.title).toBe('No Bid Breakdowns');
      expect(options.noDataInfoGraphic.message).toBe(
        'Bid breakdowns are currently not supported within this estimate.'
      );
      expect(options.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.noDataTitle'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.noDataMessage'
      );
    });
  });
});
