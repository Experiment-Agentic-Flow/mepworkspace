import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/data-access';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './bid-breakdown-grid-config';

describe('BidBreakdownGridConfig', () => {
  let service: BidBreakdownGridConfig;
  let mockDataSource: DataSource;
  let mockColumnDefinition: BidBreakdownGridColumnDefinition;
  let mockRegionService: RegionService;
  let mockApplicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    mockColumnDefinition = MockService(BidBreakdownGridColumnDefinition, {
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

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownGridConfig,
        { provide: BidBreakdownGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: RegionService, useValue: mockRegionService },
        { provide: ApplicationSettingsApi, useValue: mockApplicationSettingsApi },
      ],
    });

    service = TestBed.inject(BidBreakdownGridConfig);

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
    it('should return grid options with correct dataSource', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options).toBeDefined();
      expect(options.dataSource).toBe(mockDataSource);
    });

    it('should set height to 100%', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.height).toBe('100%');
    });

    it('should configure editing as disabled', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.editing).toBeDefined();
      expect(options.editing.allowUpdating).toBe(false);
    });

    it('should configure multiple sorting', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.sorting).toBeDefined();
      expect(options.sorting.mode).toBe('multiple');
    });

    it('should configure virtual scrolling', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.scrolling).toBeDefined();
      expect(options.scrolling.mode).toBe('virtual');
      expect(options.scrolling.showScrollbar).toBe('always');
      expect(options.scrolling.rowRenderingMode).toBe('virtual');
    });

    it('should configure state storing', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.stateStoring).toBeDefined();
      expect(options.stateStoring.enabled).toBe(true);
      expect(options.stateStoring.type).toBe('localStorage');
    });

    it('should set currency symbol based on region', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.currencySymbol).toBe('$');
      expect(mockRegionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith('US');
    });

    it('should hide borders', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.showBorders).toBe(false);
    });

    it('should accept array of BidBreakdownItem as dataSource', () => {
      const mockData: BidBreakdownItem[] = [
        {
          name: 'System',
          unallocatedCost: 9999,
          groupedBy: 'System',
          roundTotal: '10',
          autoAllocationMethod: 'Material',
        },
        {
          name: 'Unit',
          unallocatedCost: 56757,
          groupedBy: 'Unit',
          roundTotal: '1000',
          autoAllocationMethod: 'Labour',
        },
      ];

      const options = service.getGridOptions(mockData);

      expect(options.dataSource).toBe(mockData);
    });

    it('should get columns from column definition service', () => {
      service.getGridOptions(mockDataSource);

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
    });

    it('should include columns in grid options', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.columns).toBeDefined();
      expect(options.columns.length).toBe(5);
    });
  });
});
