import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { FormulaService } from './formula.service';
import { FormulaRepository } from './formula-repository';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { of } from "rxjs"
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe("FormulaRepository", () => {
    const formula = new Formula();
    formula.id = "1";
    formula.name = "hello";
    formula.variables = [];
    
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientModule, HttpClientTestingModule],
            providers: [
                { provide: CostLibraryConfig, useFactory: () => config }
            ]
        });
    });

    it('should be created', () => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);
        expect(repository).toBeTruthy();
        expect(repository.repositoryCount).toBe(0);
    });
  
    // TODO: this needs more work to process the observable
    it('should add', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);

        const observable$ = repository.add(formula);
        expect(observable$).toBeTruthy();
        done();
    });
  
    // TODO: this needs more work to process the observable
    it('should get', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);

        repository.add(formula);
        const observable$ = repository.getById("1");
        expect(observable$).toBeTruthy();
        done();
    });

    // TODO: this needs more work to process the observable
    it('should getFormulas', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);

        repository.add(formula);
        const observable$ = repository.getFormulas();
        expect(observable$).toBeTruthy();
        done();
    });

    // TODO: this needs more work to process the observable
    it('should delete', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);

        repository.add(formula);
        const observable$ = repository.delete("1");
        expect(observable$).toBeTruthy();
        done();
    });

    // TODO: this needs more work to process the observable
    it('should update', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);

        repository.add(formula);
        const patch = new JsonPatch();
        patch.items.push({ op: "replace", path: "/name", value: "goodbye" });
        const observable$ = repository.update("1", patch);
        expect(observable$).toBeTruthy();
        done();
    });

    // TODO: this needs more work to process the observable
    it('should reset', (done) => {
        const service: FormulaService = undefined;//TestBed.inject(FormulaService);
        const repository: FormulaRepository = new FormulaRepository(service);
        repository.add(formula);
        repository.reset();
        expect(repository.repositoryCount).toBe(0);
        done();
    });
});

export class FormulaRepositoryStub {
    static provide() { return { provide: FormulaRepository, useFactory: () => new FormulaRepositoryStub() } } 
    getFormulas() { return of([]) }
    getById() { return of(undefined) }
    // TODO: More
}