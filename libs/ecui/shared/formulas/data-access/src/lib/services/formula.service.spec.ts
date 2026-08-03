import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { FormulaService } from './formula.service';
import { FormulaDto, FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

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

  describe('add', () => {
    it('should POST the formula and return the saved record when called', () => {
      const toAdd = formula('1', 'new');
      const results: FormulaDto[] = [];

      service.add(toAdd).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedBaseUrl);
      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual(toAdd);
      testRequest.flush(toAdd);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(toAdd);
    });
  });

  describe('update', () => {
    it('should PATCH the formula with the provided patch when called', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'renamed');

      service.update('1', patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/formulas/1`);
      expect(testRequest.request.method).toBe('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
      testRequest.flush(formula('1', 'renamed'));
    });
  });

  describe('delete', () => {
    it('should send a DELETE request and return the result when called', () => {
      let deleteResult: boolean;

      service.delete('1').subscribe((result) => (deleteResult = result));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/formulas/1`);
      expect(testRequest.request.method).toBe('DELETE');
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
    });
  });

  describe('restore', () => {
    it('should GET the restore endpoint and return the restored formula when called', () => {
      const restored = formula('1', 'restored');
      const results: FormulaDto[] = [];

      service.restore('1').subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/formulas/1/restore`);
      expect(testRequest.request.method).toBe('GET');
      testRequest.flush(restored);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(restored);
    });
  });

  describe('headers', () => {
    it('should use the stored languageId as the Accept-Language header when present', () => {
      localStorage.setItem('languageId', 'fr-CA');

      service.getFormulas().subscribe();

      const testRequest = httpTestingController.expectOne(expectedBaseUrl);
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toBe('fr-CA');
      localStorage.removeItem('languageId');
    });
  });
});
