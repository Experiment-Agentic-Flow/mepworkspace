import { TestBed } from '@angular/core/testing';
import { CostAllocationGridConfig } from './cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { CostAllocationItem } from '../models/cost-allocation.models';

describe('CostAllocationGridConfig', () => {
  let service: CostAllocationGridConfig;
  let mockDataSource: DataSource;
  let mockTranslocoService: Partial<TranslocoService>;
  let mockColumnDefinition: Partial<CostAllocationGridColumnDefinition>;

  beforeEach(() => {
    mockColumnDefinition = {
      getColumns: jest.fn(() => [
        { dataField: 'description', caption: 'Description' },
        { dataField: 'costCategory', caption: 'Cost Category' },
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

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridConfig,
        { provide: CostAllocationGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    });

    service = TestBed.inject(CostAllocationGridConfig);

    mockDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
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

    it('should configure state storing', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.stateStoring).toBeDefined();
      expect(options.stateStoring.enabled).toBe(true);
      expect(options.stateStoring.type).toBe('localStorage');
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

    it('should accept array of CostAllocationItem as dataSource', () => {
      const mockData: CostAllocationItem[] = [
        { id: '1', description: 'Test item', costCategory: 'IndirectLabor', cost: 1000 },
        { id: '2', description: 'Another item', costCategory: 'Overhead', cost: 2000 },
      ];

      const options = service.getGridOptions(mockData);

      expect(options.dataSource).toBe(mockData);
    });

    it('should configure summary with totalItems', () => {
      const options = service.getGridOptions(mockDataSource);

      expect(options.summary).toBeDefined();
      expect(options.summary.totalItems).toBeDefined();
      expect(options.summary.totalItems).toContainEqual({
        column: 'id',
        summaryType: 'count',
      });
    });
  });
});
