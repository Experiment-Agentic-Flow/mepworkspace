import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { BidBreakdownDefinitionsGridColumnDefinition } from './bid-breakdown-definitions-grid-column-definition';
import { MockService } from 'ng-mocks';

describe('BidBreakdownDefinitionsGridColumnDefinition', () => {
  let service: BidBreakdownDefinitionsGridColumnDefinition;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key);
    Object.defineProperty(translocoService, 'langChanges$', {
      value: of('en-US'),
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownDefinitionsGridColumnDefinition,
        { provide: TranslocoService, useValue: translocoService },
      ],
    });

    service = TestBed.inject(BidBreakdownDefinitionsGridColumnDefinition);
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

    it('should include fieldName column', () => {
      const columns = service.getColumns();
      const fieldNameColumn = columns.find((col) => col.dataField === 'fieldName');

      expect(fieldNameColumn).toBeDefined();
      expect(fieldNameColumn!.dataField).toBe('fieldName');
      expect(fieldNameColumn!.dataType).toBe('string');
      expect(fieldNameColumn!.allowSorting).toBe(true);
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

      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.columns.name'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.columns.unallocatedCost'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.columns.groupedBy'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.columns.roundTotal'
      );
      expect(translocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.columns.autoAllocationMethod'
      );
    });
  });
});
