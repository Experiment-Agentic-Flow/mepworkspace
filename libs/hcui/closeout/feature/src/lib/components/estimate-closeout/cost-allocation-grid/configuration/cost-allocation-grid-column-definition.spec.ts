import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';

describe('CostAllocationGridColumnDefinition', () => {
  let service: CostAllocationGridColumnDefinition;
  let translocoService: jest.Mocked<TranslocoService>;
  let hcuiEstimatesApi: jest.Mocked<Partial<HcuiEstimatesApi>>;
  let wbsColumnFactory: jest.Mocked<WbsColumnFactory>;

  beforeEach(() => {
    const translocoServiceMock = {
      translate: jest.fn((key: string) => key),
      langChanges$: of('en-US')
    };

    const hcuiEstimatesApiMock = {
      currencySymbol$: of('$'),
      estimateWbsTreeList: jest.fn(() => [])
    };

    const wbsColumnFactoryMock = {
      createColumns: jest.fn(() => [])
    };

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridColumnDefinition,
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock },
        { provide: WbsColumnFactory, useValue: wbsColumnFactoryMock }
      ]
    });

    service = TestBed.inject(CostAllocationGridColumnDefinition);
    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
    hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi) as jest.Mocked<Partial<HcuiEstimatesApi>>;
    wbsColumnFactory = TestBed.inject(WbsColumnFactory) as jest.Mocked<WbsColumnFactory>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return all column definitions', () => {
      const columns = service.getColumns();

      expect(columns).toBeDefined();
      expect(columns.length).toBeGreaterThan(0);
    });

    it('should include selection column', () => {
      const columns = service.getColumns();
      const selectionColumn = columns.find(col => col.type === 'selection');

      expect(selectionColumn).toBeDefined();
      expect(selectionColumn?.width).toBe(50);
    });

    it('should include description column', () => {
      const columns = service.getColumns();
      const descColumn = columns.find(col => col.dataField === 'description');

      expect(descColumn).toBeDefined();
      expect(descColumn?.allowSorting).toBe(true);
    });

    it('should include cost category column with lookup', () => {
      const columns = service.getColumns();
      const costCategoryColumn = columns.find(col => col.dataField === 'costCategory');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn?.lookup).toBeDefined();
    });

    it('should include cost column with currency symbol', () => {
      const columns = service.getColumns();
      const costColumn = columns.find(col => col.dataField === 'cost');

      expect(costColumn).toBeDefined();
      expect(costColumn?.dataType).toBe('number');
    });

    it('should call WbsColumnFactory to create WBS columns', () => {
      service.getColumns();

      expect(wbsColumnFactory.createColumns).toHaveBeenCalledWith({ allowFiltering: true, allowEditing: false });
    });
  });
});
