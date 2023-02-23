import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from "rxjs"
import { FormulaEngineConfig } from '../config/formula-engine.config';
import { FormulaEngineService } from "./formula-engine.service"
import { 
    CompiledFormulaResult, EvaluatableFormula, EvaluatedFormulaResult, FormulaEngineVariable, FormulaEngineVariableValue, FormulaEngineFormula 
} from '../models/formula-engine';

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

    // TODO: Improve
    it('evaluateFormula', () => {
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

    it('evaluateFormulas', () => {
        localStorage.setItem('languageId', 'en-US');    // Coverage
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

    it('validateFormula', () => {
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

    it('validateFormulas', () => {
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

    it('getHealth', () => {
        const results = [];
        service.getHealth().subscribe(result => {
            results.push(result);
        })

        const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/gethealth`);
        testRequest.flush([new CompiledFormulaResult()]);

        expect(results).toBeDefined();
        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/gethealth`);
    })

    it('getUnitOfMeasures', () => {
        const results = [];
        service.getUnitOfMeasures().subscribe(result => {
            results.push(result);
        })

        const testRequest = httpTestingController.expectOne(`${config.formulaEngineURI}/FormulaEvaluate/getunitofmeasures`);
        testRequest.flush([new CompiledFormulaResult()]);

        expect(results).toBeDefined();
        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(`${config.formulaEngineURI}/FormulaEvaluate/getunitofmeasures`);
    })
});

export class FormulaEngineServiceStub {
    static provide() { return { provide: FormulaEngineService, useFactory: () => new FormulaEngineServiceStub() } }
    evaluateFormula() { return of(undefined) }
    evaluateFormulas() { return of([]) }
    validateFormula() { return of(undefined) }
    validateFormulas() { return of(undefined) }
    getHealth() { return of({version: "0.0"}) }
    getUnitOfMeasures() { return of([]) }
}