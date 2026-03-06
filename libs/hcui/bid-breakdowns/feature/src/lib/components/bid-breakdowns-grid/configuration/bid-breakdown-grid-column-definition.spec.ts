import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { MockService } from 'ng-mocks';

describe('BidBreakdownGridColumnDefinition', () => {
  let service: BidBreakdownGridColumnDefinition;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key);
    Object.defineProperty(translocoService, 'langChanges$', {
      value: of('en-US'),
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [BidBreakdownGridColumnDefinition, { provide: TranslocoService, useValue: translocoService }],
    });

    service = TestBed.inject(BidBreakdownGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return all column definitions', () => {
      const columns = service.getColumns();

      expect(columns).toBeDefined();
      expect(columns.length).toBe(5);
    });

    it('should include name column', () => {
      const columns = service.getColumns();
      const nameColumn = columns.find((col) => col.dataField === 'name');

      expect(nameColumn).toBeDefined();
      expect(nameColumn!.dataField).toBe('name');
      expect(nameColumn!.dataType).toBe('string');
      expect(nameColumn!.allowSorting).toBe(true);
      expect(nameColumn!.sortOrder).toBe('asc');
    });

    it('should include unallocatedCost column with currency header', () => {
      const columns = service.getColumns();
      const unallocatedCostColumn = columns.find((col) => col.dataField === 'unallocatedCost');

      expect(unallocatedCostColumn).toBeDefined();
      expect(unallocatedCostColumn!.dataField).toBe('unallocatedCost');
      expect(unallocatedCostColumn!.dataType).toBe('number');
      expect(unallocatedCostColumn!.allowSorting).toBe(true);
      expect(unallocatedCostColumn!.headerCellTemplate).toBe('currencyHeaderCell');
    });

    it('should include groupedBy column', () => {
      const columns = service.getColumns();
      const groupedByColumn = columns.find((col) => col.dataField === 'groupedBy');

      expect(groupedByColumn).toBeDefined();
      expect(groupedByColumn!.dataField).toBe('groupedBy');
      expect(groupedByColumn!.dataType).toBe('string');
      expect(groupedByColumn!.allowSorting).toBe(true);
    });

    it('should include roundTotal column with currency header', () => {
      const columns = service.getColumns();
      const roundTotalColumn = columns.find((col) => col.dataField === 'roundTotal');

      expect(roundTotalColumn).toBeDefined();
      expect(roundTotalColumn!.dataField).toBe('roundTotal');
      expect(roundTotalColumn!.dataType).toBe('number');
      expect(roundTotalColumn!.allowSorting).toBe(true);
      expect(roundTotalColumn!.headerCellTemplate).toBe('currencyHeaderCell');
    });

    it('should include autoAllocationMethod column', () => {
      const columns = service.getColumns();
      const autoAllocationMethodColumn = columns.find((col) => col.dataField === 'autoAllocationMethod');

      expect(autoAllocationMethodColumn).toBeDefined();
      expect(autoAllocationMethodColumn!.dataField).toBe('autoAllocationMethod');
      expect(autoAllocationMethodColumn!.dataType).toBe('string');
      expect(autoAllocationMethodColumn!.allowSorting).toBe(true);
    });

    it('should translate column captions', () => {
      service.getColumns();

      expect(translocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownsGrid.columns.name');
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownsGrid.columns.unallocatedCost'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownsGrid.columns.groupedBy'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownsGrid.columns.roundTotal'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownsGrid.columns.autoAllocationMethod'
      );
    });
  });
});
