import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { FormulaService } from './formula.service';
import { FormulaDto, FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-formulaTest' };
const expectedBaseUrl = `${config.costLibraryURI}/formulas/`;

describe(FormulaService.name, () => {
  let service: FormulaService;
  let httpTestingController: HttpTestingController;

  const formula = (
    id: string = '',
    name: string = '',
    variables: Variable[] = [],
    unit: string = '',
    formulaMetaData = new FormulaMetaData(),
    formulaDefinition: string = ''
  ): FormulaDto => ({
    id: id,
    name: name || `name-${id}`,
    isDeleted: false,
    variables: variables,
    unit: unit,
    formulaMetaData: formulaMetaData,
    formulaDefinition: formulaDefinition,
  });

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
    service = TestBed.inject(FormulaService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('service creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getFormulas', () => {
    it('should return all formulas when request succeeds', () => {
      const formulas = [
        formula('1', '', [], 'kg', new FormulaMetaData(), 'x+1'),
        formula('2', 'name', [], 'lb', new FormulaMetaData(), 'y*2'),
      ];
      const results: FormulaDto[] = [];

      service.getFormulas().subscribe((result) => results.push(...result));

      const testRequest = httpTestingController.expectOne(expectedBaseUrl);
      testRequest.flush(formulas);

      expect(results.length).toBe(2);
      expect(results[0]).toEqual(
        expect.objectContaining({ id: '1', name: 'name-1', isDeleted: false, unit: 'kg', formulaDefinition: 'x+1' })
      );
      expect(results[1]).toEqual(
        expect.objectContaining({ id: '2', name: 'name', isDeleted: false, unit: 'lb', formulaDefinition: 'y*2' })
      );
      expect(testRequest.request.method).toBe('GET');
      expect(testRequest.request.url).toBe(expectedBaseUrl);
      expect(testRequest.request.headers.get('Content-Type')).toBe('application/json');
    });

    it('should return an empty array when the server responds with no formulas', () => {
      const results: FormulaDto[] = [];

      service.getFormulas().subscribe((result) => results.push(...result));

      const testRequest = httpTestingController.expectOne(expectedBaseUrl);
      testRequest.flush([]);

      expect(results).toEqual([]);
      expect(testRequest.request.method).toBe('GET');
    });
  });
});
