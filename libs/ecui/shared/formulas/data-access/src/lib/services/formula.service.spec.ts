import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { FormulaService } from './formula.service';
import { FormulaDto, FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe(FormulaService.name, () => {
  const formula = (
    id: string = '',
    name: string = '',
    variables: Variable[] = [],
    unit: string = '',
    formulaMetaData = new FormulaMetaData(),
    formulaDefinition: string = ''): FormulaDto => ({
    id: id,
    name: name || `name-${id}`,
    isDeleted: false,
    variables: variables,
    unit: unit,
    formulaMetaData: formulaMetaData,
    formulaDefinition: formulaDefinition
  })

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [
      { provide: CostLibraryConfig, useFactory: () => config }
    ]
  }));

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: FormulaService = TestBed.inject(FormulaService);
      expect(service).toBeTruthy();
    });
  });

  describe('getFormulas', () => {
    it('should get formulas', () => {
      const service: FormulaService = TestBed.inject(FormulaService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const formulas = [formula('1'), formula('2', 'name')];
      service.getFormulas().subscribe(result => {
        results.push(...result);
      })

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/formulas/`);
      testRequest.flush(formulas);

      expect(results).toBeDefined();
      expect(results.length).toBe(2);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('name-1');
      expect(results[1].id).toBe('2');
      expect(results[1].name).toBe('name');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/formulas/`);
    });
  });
});
