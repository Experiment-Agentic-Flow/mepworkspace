import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('CostAllocationGridColumnDefinition', () => {
  let service: CostAllocationGridColumnDefinition;
  let translocoService: TranslocoService;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key);
    Object.defineProperty(translocoService, 'langChanges$', {
      value: of('en-US'),
      writable: true,
    });

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      currencySymbol$: of('$'),
      estimateWbsTreeList: signal([]),
    });

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridColumnDefinition,
        { provide: TranslocoService, useValue: translocoService },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi }
      ]
    });

    service = TestBed.inject(CostAllocationGridColumnDefinition);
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
      expect(selectionColumn!.type).toBe('selection');
      expect(selectionColumn!.width).toBe(50);
      expect(selectionColumn!.allowFiltering).toBe(false);
      expect(selectionColumn!.allowSorting).toBe(false);
    });

    it('should include description column', () => {
      const columns = service.getColumns();
      const descColumn = columns.find(col => col.dataField === 'description');

      expect(descColumn).toBeDefined();
      expect(descColumn!.dataField).toBe('description');
      expect(descColumn!.allowSorting).toBe(true);
      expect(descColumn!.allowFiltering).toBe(true);
    });

    it('should include cost category column with lookup', () => {
      const columns = service.getColumns();
      const costCategoryColumn = columns.find(col => col.dataField === 'costCategory');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn!.dataField).toBe('costCategory');
      expect(costCategoryColumn!.lookup).toBeDefined();
      expect(costCategoryColumn!.allowSorting).toBe(true);
      expect(costCategoryColumn!.allowFiltering).toBe(true);
    });

    it('should include cost column with currency symbol', () => {
      const columns = service.getColumns();
      const costColumn = columns.find(col => col.dataField === 'cost');

      expect(costColumn).toBeDefined();
      expect(costColumn!.dataField).toBe('cost');
      expect(costColumn!.dataType).toBe('number');
      expect(costColumn!.alignment).toBe('right');
      expect(costColumn!.allowSorting).toBe(true);
      expect(costColumn!.allowFiltering).toBe(true);
    });

    it('should create WBS columns from estimate WBS tree list', () => {
      const columns = service.getColumns();

      expect(columns.length).toBe(4);
    });

    it('should create WBS columns when tree list is not empty', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: '1', name: 'Work Breakdown', sortOrder: 1, color: '#000000' },
        { id: '2', name: 'Phase', sortOrder: 2, color: '#000000' }
      ]);

      const columns = service.getColumns();

      expect(columns.length).toBe(6);

      const wbsColumns = columns.filter(col =>
        col.dataField === 'workBreakdown1' || col.dataField === 'phase'
      );
      expect(wbsColumns.length).toBe(2);
    });

    it('should handle null or undefined WBS tree list', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal(null as any);

      const columns = service.getColumns();

      expect(columns.length).toBe(4);
    });
  });
});
