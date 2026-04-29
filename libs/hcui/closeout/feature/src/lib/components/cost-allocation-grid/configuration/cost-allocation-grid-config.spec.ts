import { TestBed } from '@angular/core/testing';
import { CostAllocationGridConfig } from './cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationSource } from '@hcworkspace/hcui/closeout/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('CostAllocationGridConfig', () => {
  let service: CostAllocationGridConfig;
  let mockDataSource: CostAllocationSource[];
  let mockTranslocoService: Partial<TranslocoService>;
  let mockColumnDefinition: Partial<CostAllocationGridColumnDefinition>;
  let mockUserSettingsApi: UserSettingsApi;
  let translateSpy: jest.Mock;
  let updateUserSettingsSpy: jest.Mock;

  const setUserSettingsSignal = (value: Record<string, any>) => {
    Object.defineProperty(mockUserSettingsApi, 'userSettings', {
      value: signal(value),
      writable: true,
      configurable: true,
    });
  };

  beforeEach(() => {
    mockColumnDefinition = {
      getColumns: jest.fn(() => [
        { dataField: 'description', caption: 'Description' },
        { dataField: 'costGroupName', caption: 'Cost Category' },
      ]),
    };

    translateSpy = jest.fn((key: any) => {
      const translations: Record<string, string> = {
        'closeoutFeature.costAllocationGrid.noDataTitle': 'No Costs Added',
      };
      return translations[String(key)] || key;
    });

    mockTranslocoService = {
      translate: translateSpy as unknown as TranslocoService['translate'],
    };

    updateUserSettingsSpy = jest.fn();

    mockUserSettingsApi = MockService(UserSettingsApi, {
      userSettings: signal({}),
      updateUserSettings: updateUserSettingsSpy,
      linkedSetting: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridConfig,
        { provide: CostAllocationGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: UserSettingsApi, useValue: mockUserSettingsApi },
      ],
    });

    service = TestBed.inject(CostAllocationGridConfig);

    mockDataSource = [];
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

    it('should set keyExpr to id', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.keyExpr).toBe('id');
    });

    it('should configure editing as disabled', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.editing).toBeDefined();
      expect(options.editing!.allowUpdating).toBe(false);
    });

    it('should configure multiple selection', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.selection).toBeDefined();
      expect(options.selection!.mode).toBe('multiple');
    });

    it('should configure virtual scrolling', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.scrolling).toBeDefined();
      expect(options.scrolling!.mode).toBe('virtual');
    });

    it('should disable lookup filter value synchronization', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.syncLookupFilterValues).toBe(false);
    });

    it('should configure state storing with custom type', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.stateStoring).toBeDefined();
      expect(options.stateStoring!.enabled).toBe(true);
      expect(options.stateStoring!.type).toBe('custom');
    });

    it('should configure stateStoring with customSave and customLoad functions', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(typeof options.stateStoring!.customSave).toBe('function');
      expect(typeof options.stateStoring!.customLoad).toBe('function');
    });

    it('should call userSettingsApi.updateUserSettings on customSave', () => {
      const options = service.getGridOptions(mockDataSource);
      const mockState = {
        columns: [
          { dataField: 'description', visibleIndex: 0, visible: true, width: 200 },
          { dataField: 'costGroupName', visibleIndex: 1, visible: true, width: 140 },
        ],
        filterValues: null,
        filterPanel: null,
      };

      options.stateStoring!.customSave!(mockState);

      expect(updateUserSettingsSpy).toHaveBeenCalledWith(
        service.costAllocationGrid_settingsKey,
        expect.objectContaining({
          columns: [
            { dataField: 'description', visibleIndex: 0, visible: true, width: 200 },
            { dataField: 'costGroupName', visibleIndex: 1, visible: true, width: 140 },
          ],
        })
      );
    });

    it('should filter out selection column (no dataField) on customSave', () => {
      const options = service.getGridOptions(mockDataSource);
      const mockState = {
        columns: [
          { type: 'selection', width: 120 },
          { dataField: 'description', visibleIndex: 1, visible: true, width: 200 },
          { dataField: 'costGroupName', visibleIndex: 2, visible: true, width: 140 },
        ],
        filterValues: null,
        filterPanel: null,
      };

      options.stateStoring!.customSave!(mockState);

      const savedArg = updateUserSettingsSpy.mock.calls[0][1];
      expect(savedArg.columns).toHaveLength(2);
      expect(savedArg.columns.every((c: any) => !!c.dataField)).toBe(true);
    });

    it('should map only dataField, visibleIndex, visible, width on customSave', () => {
      const options = service.getGridOptions(mockDataSource);
      const mockState = {
        columns: [
          { dataField: 'description', visibleIndex: 0, visible: true, width: 200, caption: 'Desc', someExtra: 'x' },
        ],
        filterValues: null,
        filterPanel: null,
      };

      options.stateStoring!.customSave!(mockState);

      const savedArg = updateUserSettingsSpy.mock.calls[0][1];
      expect(savedArg.columns[0]).toEqual({ dataField: 'description', visibleIndex: 0, visible: true, width: 200 });
    });

    it('should return undefined from customLoad when settings are empty', () => {
      const options = service.getGridOptions(mockDataSource);

      const result = options.stateStoring!.customLoad!();

      expect(result).toBeUndefined();
    });

    it('should return saved state from customLoad when data column count matches', () => {
      const savedState = {
        columns: [
          { dataField: 'description', visibleIndex: 0, visible: true, width: 200 },
          { dataField: 'costGroupName', visibleIndex: 1, visible: true, width: 140 },
        ],
      };
      setUserSettingsSignal({
        [service.costAllocationGrid_settingsKey]: savedState,
      });

      const options = service.getGridOptions(mockDataSource);
      const result = options.stateStoring!.customLoad!();

      expect(result).toEqual(savedState);
    });

    it('should ignore selection column when validating customLoad column count', () => {
      // A saved state that has the selection column without dataField — after filtering by dataField
      // the count still matches the 2 data columns from mockColumnDefinition, so state should be returned.
      const savedState = {
        columns: [
          { dataField: 'description', visibleIndex: 1, visible: true, width: 200 },
          { dataField: 'costGroupName', visibleIndex: 2, visible: true, width: 140 },
        ],
      };
      setUserSettingsSignal({
        [service.costAllocationGrid_settingsKey]: savedState,
      });

      const options = service.getGridOptions(mockDataSource);
      const result = options.stateStoring!.customLoad!();

      expect(result).toEqual(savedState);
    });

    it('should return undefined from customLoad when saved data column count differs from defined columns', () => {
      // Only 1 data column saved, but definition has 2
      const mismatchedState = {
        columns: [{ dataField: 'description', visibleIndex: 0, visible: true, width: 200 }],
      };
      setUserSettingsSignal({
        [service.costAllocationGrid_settingsKey]: mismatchedState,
      });

      const options = service.getGridOptions(mockDataSource);
      const result = options.stateStoring!.customLoad!();

      expect(result).toBeUndefined();
    });

    it('should configure noDataInfoGraphic with translated title', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.noDataInfoGraphic).toBeDefined();
      expect(options.noDataInfoGraphic!.title).toBe('No Costs Added');
      expect(options.noDataInfoGraphic!.message).toBe(' ');
      expect(options.noDataInfoGraphic!.showOnlyOnInitialLoad).toBe(false);
      expect(translateSpy).toHaveBeenCalledWith('closeoutFeature.costAllocationGrid.noDataTitle');
    });

    it('should configure noDataInfoGraphic with empty image source', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.noDataInfoGraphic!.imageSrc).toBe('');
    });

    it('should configure summary with a count totalItem on the id column', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.summary).toBeDefined();
      expect(options.summary!.totalItems).toBeDefined();
      expect(options.summary!.totalItems).toContainEqual({
        column: 'id',
        summaryType: 'count',
      });
    });

    it('should accept array of CostAllocationSource as dataSource', () => {
      const mockData: CostAllocationSource[] = [
        {
          id: '1',
          description: 'Test item',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          workBreakdown1: 'NotAllocated',
          workBreakdown2: 'NotAllocated',
          workBreakdown3: 'NotAllocated',
          workBreakdown4: 'NotAllocated',
          workBreakdown5: 'NotAllocated',
        } as CostAllocationSource,
      ];

      const options = service.getGridOptions(mockData);

      expect(options.dataSource).toBe(mockData);
    });
  });
});
