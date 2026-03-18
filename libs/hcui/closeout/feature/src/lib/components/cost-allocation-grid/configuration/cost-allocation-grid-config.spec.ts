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

  beforeEach(() => {
    mockColumnDefinition = {
      getColumns: jest.fn(() => [
        { dataField: 'description', caption: 'Description' },
        { dataField: 'costGroupName', caption: 'Cost Category' },
      ]),
    };

    mockTranslocoService = {
      translate: jest.fn((key: string) => {
        const translations: Record<string, string> = {
          'closeoutFeature.costAllocationGrid.noDataTitle': 'No Costs Added',
        };
        return translations[key] || key;
      }),
    };

    mockUserSettingsApi = MockService(UserSettingsApi, {
      userSettings: signal({}),
      updateUserSettings: jest.fn(),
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
      expect(options.editing.allowUpdating).toBe(false);
    });

    it('should configure multiple selection', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.selection).toBeDefined();
      expect(options.selection.mode).toBe('multiple');
    });

    it('should configure virtual scrolling', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.scrolling).toBeDefined();
      expect(options.scrolling.mode).toBe('virtual');
    });

    it('should configure state storing with custom type', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.stateStoring).toBeDefined();
      expect(options.stateStoring.enabled).toBe(true);
      expect(options.stateStoring.type).toBe('custom');
    });

    it('should configure stateStoring with customSave and customLoad functions', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(typeof options.stateStoring.customSave).toBe('function');
      expect(typeof options.stateStoring.customLoad).toBe('function');
    });

    it('should call userSettingsApi.updateUserSettings on customSave', () => {
      const options = service.getGridOptions(mockDataSource);
      const mockState = { columns: [{ name: 'description' }], filterValues: null, filterPanel: null };

      options.stateStoring.customSave(mockState);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith(
        service.costAllocationGrid_settingsKey,
        expect.objectContaining({ columns: mockState.columns })
      );
    });

    it('should return undefined from customLoad when settings are empty', () => {
      const options = service.getGridOptions(mockDataSource);

      const result = options.stateStoring.customLoad();

      expect(result).toBeUndefined();
    });

    it('should configure noDataInfoGraphic with translated title', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.noDataInfoGraphic).toBeDefined();
      expect(options.noDataInfoGraphic.title).toBe('No Costs Added');
      expect(options.noDataInfoGraphic.message).toBe(' ');
      expect(options.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('closeoutFeature.costAllocationGrid.noDataTitle');
    });

    it('should configure noDataInfoGraphic with empty image source', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.noDataInfoGraphic.imageSrc).toBe('');
    });

    it('should configure summary with a count totalItem on the id column', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.summary).toBeDefined();
      expect(options.summary.totalItems).toBeDefined();
      expect(options.summary.totalItems).toContainEqual({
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
          workBreakdown1: 'All',
          workBreakdown2: 'All',
          workBreakdown3: 'All',
          workBreakdown4: 'All',
          workBreakdown5: 'All',
        } as CostAllocationSource,
      ];

      const options = service.getGridOptions(mockData);

      expect(options.dataSource).toBe(mockData);
    });
  });
});
