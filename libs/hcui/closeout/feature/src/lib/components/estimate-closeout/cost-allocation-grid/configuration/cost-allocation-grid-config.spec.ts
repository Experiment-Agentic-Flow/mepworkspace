import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CostAllocationGridConfig } from './cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

describe('CostAllocationGridConfig', () => {
  let service: CostAllocationGridConfig;
  let mockDataSource: DataSource;

  beforeEach(() => {
   let costAllocationGridColumnDefinition: CostAllocationGridColumnDefinition;
   costAllocationGridColumnDefinition = MockService(CostAllocationGridColumnDefinition, {
      getColumns: jest.fn(() => [
        { dataField: 'description', caption: 'Description' },
        { dataField: 'costCategory', caption: 'Cost Category' },
      ]),
    });
     { provide: CostAllocationGridColumnDefinition, useValue: costAllocationGridColumnDefinition },
      translate: jest.fn((key: string) => key),
      langChanges$: of('en-US')
    };

    const hcuiEstimatesApiMock = {
      currencySymbol$: of('$'),
      estimateWbsTreeList: jest.fn(() => [])
    };

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridConfig,
        CostAllocationGridColumnDefinition,
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock }
      ]
    });

    service = TestBed.inject(CostAllocationGridConfig);

    mockDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: []
      })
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
  });
});
