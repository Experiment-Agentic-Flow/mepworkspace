import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { FormulaEngineConfig } from '../config/formula-engine.config';
import { FormulaEngineService } from "./formula-engine.service"
import { CompiledFormulaResult } from '../models/compiled-formula-result';
import { EvaluatableFormula } from '../models/evaluatable-formula';
import { EvaluatedFormulaResult } from '../models/evaluated-formula-result';
import { FormulaEngineFormula } from '../models/formula-engine-formula';
import { FormulaEngineVariable } from '../models/formula-engine-variable';
import { FormulaEngineVariableValue } from '../models/formula-engine-variable-value';

const config: FormulaEngineConfig = <any>{ formulaEngineURI: 'https://dev-formulaEngineTest' };

// There was no describe before and I don't how this lib past UT coverage before! So I just added it quickly.
describe(FormulaEngineService.name, () => {
  let service: FormulaEngineService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: FormulaEngineConfig, useFactory: () => config }
      ]
    });
    service = TestBed.inject(FormulaEngineService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('evaluateFormula', () => {
    it('should call evaluateFormula endpoint and return result', () => {
      // Coverage
      const ef = new EvaluatableFormula();
      ef.formula = new FormulaEngineFormula('1', 'name', 'm', '2 * var1', []);
      ef.variables = [new FormulaEngineVariable('var1', 'm', 0, 100)];
      ef.values = [new FormulaEngineVariableValue('val', 0, 'm')];

      const results = [];
      service.evaluateFormula(ef).subscribe(result => {
        results.push(result);
      })

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
      testRequest.flush([new EvaluatedFormulaResult()]);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
    });
  });

  describe('evaluateFormulas', () => {
    it('should call evaluateFormulas endpoint and return results', () => {
      localStorage.setItem('languageId', 'en-US'); // Coverage
      const results = [];
      service.evaluateFormulas(undefined).subscribe(result => {
        results.push(result);
      })

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformulas`);
      testRequest.flush([new EvaluatedFormulaResult()]);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformulas`);
    })
  });

  describe('validateFormula', () => {
    it('should call validateFormula endpoint and return result', () => {
      const results = [];
      service.validateFormula(undefined).subscribe(result => {
        results.push(result);
      })

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/validateformula`);
      testRequest.flush([new CompiledFormulaResult()]);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/validateformula`);
    })
  });

  describe('validateFormulas', () => {
    it('should call validateFormulas endpoint and return results', () => {
      const results = [];
      service.validateFormulas(undefined).subscribe(result => {
        results.push(result);
      })

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/validateformulas`);
      testRequest.flush([new CompiledFormulaResult()]);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/validateformulas`);
    })
  });
});
