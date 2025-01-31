import { TestBed } from '@angular/core/testing';
import { FilterRowConfigurationService } from './filter-row-configuration.service';
import { TranslocoService } from '@ngneat/transloco';
import { FilterRow } from 'devextreme/common/grids';

describe('FilterRowConfigurationService', () => {
  let service: FilterRowConfigurationService;
  let translocoService: jest.Mocked<TranslocoService>;

  beforeEach(() => {
    jest.clearAllMocks();

    const translocoSpy = {
      translate: jest.fn(),
    };
    TestBed.configureTestingModule({
      providers: [FilterRowConfigurationService, { provide: TranslocoService, useValue: translocoSpy }],
    });
    service = TestBed.inject(FilterRowConfigurationService);
    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should configure the filter row descriptions', () => {
    const filterRow: FilterRow = { operationDescriptions: {} } as FilterRow;
    translocoService.translate.mockImplementation((key: string) => key);

    const result = service.performFilterRowTranslations(filterRow, translocoService);

    expect(result.operationDescriptions.between).toBe('mepGrid.filterRow.between');
    expect(result.operationDescriptions.contains).toBe('mepGrid.filterRow.contains');
    expect(result.operationDescriptions.endsWith).toBe('mepGrid.filterRow.endsWith');
    expect(result.operationDescriptions.equal).toBe('mepGrid.filterRow.equals');
    expect(result.operationDescriptions.greaterThan).toBe('mepGrid.filterRow.greaterThan');
    expect(result.operationDescriptions.greaterThanOrEqual).toBe('mepGrid.filterRow.greaterThanOrEqual');
    expect(result.operationDescriptions.lessThan).toBe('mepGrid.filterRow.lessThan');
    expect(result.operationDescriptions.lessThanOrEqual).toBe('mepGrid.filterRow.lessThanOrEqual');
    expect(result.operationDescriptions.notContains).toBe('mepGrid.filterRow.notContains');
    expect(result.operationDescriptions.notEqual).toBe('mepGrid.filterRow.notEquals');
    expect(result.operationDescriptions.startsWith).toBe('mepGrid.filterRow.startsWith');
    expect(result.resetOperationText).toBe('mepGrid.filterRow.reset');
    expect(result.showAllText).toBe('(allText)');
  });
});
