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
    jest.spyOn(translocoService, 'translate').mockImplementation((key: any) => key as any);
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
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
      ],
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
      const selectionColumn = columns.find((col) => col.type === 'selection');

      expect(selectionColumn).toBeDefined();
      expect(selectionColumn!.type).toBe('selection');
      expect(selectionColumn!.width).toBe(40);
      expect(selectionColumn!.allowFiltering).toBe(false);
      expect(selectionColumn!.allowSorting).toBe(false);
      expect(selectionColumn!.allowResizing).toBe(false);
      expect(selectionColumn!.allowReordering).toBe(false);
    });

    it('should include description column', () => {
      const columns = service.getColumns();
      const descColumn = columns.find((col) => col.dataField === 'description');

      expect(descColumn).toBeDefined();
      expect(descColumn!.dataField).toBe('description');
      expect(descColumn!.allowSorting).toBe(true);
      expect(descColumn!.allowFiltering).toBe(true);
    });

    it('should include cost category column with lookup', () => {
      const columns = service.getColumns();
      const costCategoryColumn = columns.find((col) => col.dataField === 'costGroupName');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn!.dataField).toBe('costGroupName');
      expect(costCategoryColumn!.lookup).toBeDefined();
      expect(costCategoryColumn!.allowSorting).toBe(true);
      expect(costCategoryColumn!.allowFiltering).toBe(true);
    });

    it('should include cost column with currency symbol', () => {
      const columns = service.getColumns();
      const costColumn = columns.find((col) => col.dataField === 'cost');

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
        { id: '2', name: 'Phase', sortOrder: 2, color: '#000000' },
      ]);

      const columns = service.getColumns();

      expect(columns.length).toBe(6);

      const wbsColumns = columns.filter((col) => col.dataField === 'workBreakdown1' || col.dataField === 'phase');
      expect(wbsColumns.length).toBe(2);
    });

    it('should configure WBS columns with lookup filter', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: '1', name: 'Work Breakdown', sortOrder: 1, color: '#000000' },
        { id: '2', name: 'Phase', sortOrder: 2, color: '#000000' },
      ]);

      const columns = service.getColumns();
      const wbsColumns = columns.filter((col) => col.dataField === 'workBreakdown1' || col.dataField === 'phase');

      wbsColumns.forEach((col) => {
        expect(col.lookup).toBeDefined();
        expect(col.lookup!.dataSource).toBeDefined();
        expect(col.lookup!.valueExpr).toBe('value');
        expect(col.lookup!.displayExpr).toBe('text');
      });
    });

    it('should configure WBS columns with allocation status filter options', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: '1', name: 'Work Breakdown', sortOrder: 1, color: '#000000' },
      ]);

      const columns = service.getColumns();
      const wbsColumn = columns.find((col) => col.dataField === 'workBreakdown1');

      expect(wbsColumn).toBeDefined();
      expect(wbsColumn!.lookup).toBeDefined();
      expect(wbsColumn!.lookup!.dataSource).toEqual([
        { value: 'Allocated', text: 'closeoutFeature.costAllocationGrid.filters.allocated' },
        { value: 'PartlyAllocated', text: 'closeoutFeature.costAllocationGrid.filters.partlyAllocated' },
        { value: 'NotAllocated', text: 'closeoutFeature.costAllocationGrid.filters.notAllocated' },
      ]);
    });

    it('should not include All in WBS filter lookup when using filter row showAllText', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: '1', name: 'Work Breakdown', sortOrder: 1, color: '#000000' },
      ]);

      const columns = service.getColumns();
      const wbsColumn = columns.find((col) => col.dataField === 'workBreakdown1');

      expect(wbsColumn).toBeDefined();
      expect(wbsColumn!.lookup).toBeDefined();
      const lookupDataSource = wbsColumn!.lookup!.dataSource as Array<{ value: string; text: string }>;
      const allEntry = lookupDataSource.find((item) => item.value === 'All');
      expect(allEntry).toBeUndefined();
    });

    it('should not include All in cost category filter lookup when using filter row showAllText', () => {
      const columns = service.getColumns();
      const costCategoryColumn = columns.find((col) => col.dataField === 'costGroupName');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn!.lookup).toBeDefined();
      const lookupDataSource = costCategoryColumn!.lookup!.dataSource as Array<{ value: string; text: string }>;
      const allEntry = lookupDataSource.find((item) => item.value === 'All');
      expect(allEntry).toBeUndefined();
    });

    it('should configure cost category lookup with all fixed options', () => {
      const columns = service.getColumns();
      const costCategoryColumn = columns.find((col) => col.dataField === 'costGroupName');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn!.lookup).toBeDefined();
      expect(costCategoryColumn!.lookup!.dataSource).toEqual([
        { value: 'IndirectLabor', text: 'closeoutFeature.costAllocationGrid.costCategories.indirectLabor' },
        { value: 'Overhead', text: 'closeoutFeature.costAllocationGrid.costCategories.overhead' },
        { value: 'Prelims', text: 'closeoutFeature.costAllocationGrid.costCategories.prelims' },
        { value: 'Quotes', text: 'closeoutFeature.costAllocationGrid.costCategories.quotes' },
        { value: 'Subcontractor', text: 'closeoutFeature.costAllocationGrid.costCategories.subContractors' },
      ]);
    });

    it('should configure WBS columns with cellTemplate for allocation status chips', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: '1', name: 'Work Breakdown', sortOrder: 1, color: '#000000' },
      ]);

      const columns = service.getColumns();
      const wbsColumn = columns.find((col) => col.dataField === 'workBreakdown1');

      expect(wbsColumn).toBeDefined();
      expect(wbsColumn!.cellTemplate).toBe('allocationStatusChipTemplate');
    });

    it('should handle null or undefined WBS tree list', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal(null as any);

      const columns = service.getColumns();

      expect(columns.length).toBe(4);
    });
  });
});
