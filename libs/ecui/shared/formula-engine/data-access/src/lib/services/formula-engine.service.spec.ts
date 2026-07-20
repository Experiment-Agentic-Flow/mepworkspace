import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { FormulaEngineConfig } from '../config/formula-engine.config';
import { FormulaEngineService } from './formula-engine.service';
import { CompiledFormulaResult } from '../models/compiled-formula-result';
import { EvaluatableFormula } from '../models/evaluatable-formula';
import { EvaluatedFormulaResult } from '../models/evaluated-formula-result';
import { FormulaEngineFormula } from '../models/formula-engine-formula';
import { FormulaEngineVariable } from '../models/formula-engine-variable';
import { FormulaEngineVariableValue } from '../models/formula-engine-variable-value';
import { EvaluatableFormulas } from '../models/evaluatable-formulas';

const config: FormulaEngineConfig = <any>{ formulaEngineURI: 'https://dev-formulaEngineTest' };

describe(FormulaEngineService.name, () => {
  let service: FormulaEngineService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: FormulaEngineConfig, useFactory: () => config }],
    });
    service = TestBed.inject(FormulaEngineService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('languageId');
  });

  describe('evaluateFormula', () => {
    it('should POST to evaluateformula endpoint with formula data and return the evaluated result', () => {
      const variable = new FormulaEngineVariable('var1', 'm', 0, 100);
      const variableValue = new FormulaEngineVariableValue('var1', 42, 'm');
      const formula = new FormulaEngineFormula('1', 'testFormula', 'm', '2 * var1', [variable]);
      const ef = new EvaluatableFormula();
      ef.formula = formula;
      ef.variables = [variable];
      ef.values = [variableValue];

      const mockResult = new EvaluatedFormulaResult('formula-1');
      mockResult.variablesReferenced = ['var1'];

      let capturedResult: EvaluatedFormulaResult;
      service.evaluateFormula(ef).subscribe((result) => {
        capturedResult = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
      testRequest.flush(mockResult);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
      expect(testRequest.request.body).toEqual(ef);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(capturedResult).toEqual(mockResult);
      expect(capturedResult.id).toEqual('formula-1');
      expect(capturedResult.variablesReferenced).toEqual(['var1']);
    });

    it('should send Accept-Language header from localStorage when languageId is set', () => {
      localStorage.setItem('languageId', 'fr-FR');
      const ef = new EvaluatableFormula();
      ef.formula = new FormulaEngineFormula('1', 'name', 'm', '2 * var1', []);
      ef.variables = [];
      ef.values = [];

      service.evaluateFormula(ef).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
      testRequest.flush(new EvaluatedFormulaResult());

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-FR');
    });

    it('should default Accept-Language to en-US when no languageId is stored in localStorage', () => {
      localStorage.removeItem('languageId');
      const ef = new EvaluatableFormula();
      ef.formula = new FormulaEngineFormula('1', 'name', 'm', '2 * var1', []);
      ef.variables = [];
      ef.values = [];

      service.evaluateFormula(ef).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformula`);
      testRequest.flush(new EvaluatedFormulaResult());

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('evaluateFormulas', () => {
    it('should POST to evaluateformulas endpoint with formulas data and return an array of evaluated results', () => {
      const variable = new FormulaEngineVariable('var1', 'm', 0, 100);
      const variableValue = new FormulaEngineVariableValue('var1', 10, 'm');
      const formula = new FormulaEngineFormula('1', 'testFormula', 'm', 'var1 * 2', [variable]);
      const efs = new EvaluatableFormulas();
      efs.formulas = [formula];
      efs.variables = [variable];
      efs.values = [variableValue];

      const mockResults = [new EvaluatedFormulaResult('result-1'), new EvaluatedFormulaResult('result-2')];

      let capturedResults: EvaluatedFormulaResult[];
      service.evaluateFormulas(efs).subscribe((results) => {
        capturedResults = results;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.formulaEngineURI}/FormulaEvaluate/evaluateformulas`
      );
      testRequest.flush(mockResults);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/evaluateformulas`);
      expect(testRequest.request.body).toEqual(efs);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(capturedResults).toEqual(mockResults);
      expect(capturedResults).toHaveLength(2);
      expect(capturedResults[0].id).toEqual('result-1');
      expect(capturedResults[1].id).toEqual('result-2');
    });

    it('should send Accept-Language header from localStorage when languageId is set', () => {
      localStorage.setItem('languageId', 'en-US');
      const efs = new EvaluatableFormulas();
      efs.formulas = [];
      efs.variables = [];
      efs.values = [];

      service.evaluateFormulas(efs).subscribe();

      const testRequest = httpTestingController.expectOne(
        `${config.formulaEngineURI}/FormulaEvaluate/evaluateformulas`
      );
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('validateFormula', () => {
    it('should POST to validateformula endpoint with formula data and return the compiled result', () => {
      const variable = new FormulaEngineVariable('var1', 'm', 0, 100);
      const formula = new FormulaEngineFormula('1', 'testFormula', 'm', 'var1 * 2', [variable]);
      const ef = new EvaluatableFormula();
      ef.formula = formula;
      ef.variables = [variable];

      const mockResult = new CompiledFormulaResult();
      mockResult.id = 'compiled-1';
      mockResult.variablesReferenced = ['var1'];

      let capturedResult: CompiledFormulaResult;
      service.validateFormula(ef).subscribe((result) => {
        capturedResult = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/validateformula`);
      testRequest.flush(mockResult);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/validateformula`);
      expect(testRequest.request.body).toEqual(ef);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(capturedResult).toEqual(mockResult);
      expect(capturedResult.id).toEqual('compiled-1');
      expect(capturedResult.variablesReferenced).toEqual(['var1']);
    });
  });

  describe('validateFormulas', () => {
    it('should POST to validateformulas endpoint with formulas data and return a map of compiled results', () => {
      const variable = new FormulaEngineVariable('var1', 'm', 0, 100);
      const formula = new FormulaEngineFormula('1', 'testFormula', 'm', 'var1 * 2', [variable]);
      const efs = new EvaluatableFormulas();
      efs.formulas = [formula];
      efs.variables = [variable];

      const compiledResult = new CompiledFormulaResult();
      compiledResult.id = 'formula-1';
      compiledResult.variablesReferenced = ['var1'];
      const mockResults: { [id: string]: CompiledFormulaResult } = { 'formula-1': compiledResult };

      let capturedResults: { [id: string]: CompiledFormulaResult };
      service.validateFormulas(efs).subscribe((results) => {
        capturedResults = results;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.formulaEngineURI}/FormulaEvaluate/validateformulas`
      );
      testRequest.flush(mockResults);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/validateformulas`);
      expect(testRequest.request.body).toEqual(efs);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(capturedResults).toEqual(mockResults);
      expect(capturedResults['formula-1']).toEqual(compiledResult);
      expect(capturedResults['formula-1'].variablesReferenced).toEqual(['var1']);
    });
  });
});
