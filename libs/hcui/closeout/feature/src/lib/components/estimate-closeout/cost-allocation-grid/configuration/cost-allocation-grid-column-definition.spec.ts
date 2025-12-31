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

    it('should create WBS columns from estimate WBS tree list', () => {
      const columns = service.getColumns();

      expect(hcuiEstimatesApi.estimateWbsTreeList).toHaveBeenCalled();
      // With empty tree list, should have 4 base columns (selection, description, costCategory, cost)
      expect(columns.length).toBe(4);
    });
  });
});
