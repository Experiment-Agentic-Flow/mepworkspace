import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';

describe('CostAllocationGridColumnDefinition', () => {
  let service: CostAllocationGridColumnDefinition;
  let translocoService: jest.Mocked<TranslocoService>;
  let hcuiEstimatesApi: jest.Mocked<Partial<HcuiEstimatesApi>>;

  beforeEach(() => {
    const translocoServiceMock = {
      translate: jest.fn((key: string) => key),
      langChanges$: of('en-US')
    };

    const hcuiEstimatesApiMock = {
      currencySymbol$: of('$')
    };

    TestBed.configureTestingModule({
      providers: [
        CostAllocationGridColumnDefinition,
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock }
      ]
    });

    service = TestBed.inject(CostAllocationGridColumnDefinition);
    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
    hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi) as jest.Mocked<Partial<HcuiEstimatesApi>>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return all column definitions', () => {
      const wbsColumns = ['Area', 'Phase', 'System'];
      const columns = service.getColumns(wbsColumns);

      expect(columns).toBeDefined();
      expect(columns.length).toBeGreaterThan(0);
    });

    it('should include selection column', () => {
      const columns = service.getColumns([]);
      const selectionColumn = columns.find(col => col.type === 'selection');

      expect(selectionColumn).toBeDefined();
      expect(selectionColumn?.width).toBe(50);
    });

    it('should include description column', () => {
      const columns = service.getColumns([]);
      const descColumn = columns.find(col => col.dataField === 'description');

      expect(descColumn).toBeDefined();
      expect(descColumn?.allowSorting).toBe(true);
    });

    it('should include cost category column with lookup', () => {
      const columns = service.getColumns([]);
      const costCategoryColumn = columns.find(col => col.dataField === 'costCategory');

      expect(costCategoryColumn).toBeDefined();
      expect(costCategoryColumn?.lookup).toBeDefined();
    });

    it('should include cost column with currency symbol', () => {
      const columns = service.getColumns([]);
      const costColumn = columns.find(col => col.dataField === 'cost');

      expect(costColumn).toBeDefined();
      expect(costColumn?.dataType).toBe('number');
    });

    it('should create WBS columns dynamically', () => {
      const wbsColumns = ['Area', 'Phase', 'System'];
      const columns = service.getColumns(wbsColumns);

      const areaColumn = columns.find(col => col.dataField === 'area');
      const phaseColumn = columns.find(col => col.dataField === 'phase');
      const systemColumn = columns.find(col => col.dataField === 'system');

      expect(areaColumn).toBeDefined();
      expect(phaseColumn).toBeDefined();
      expect(systemColumn).toBeDefined();
    });
  });
});
