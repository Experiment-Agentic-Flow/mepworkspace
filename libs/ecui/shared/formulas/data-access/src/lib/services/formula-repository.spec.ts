import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { FormulaService } from './formula.service';
import { FormulaRepository } from './formula-repository';
import { Formula, FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';
import { FormulaServiceStub } from './formula.service.stub';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe("FormulaRepository", () => {
    let service: FormulaService;
    const formula = new Formula();
    formula.id = "1";
    formula.name = "hello";
    formula.variables = [];

    const formulaDto = new FormulaDto();
    formulaDto.id = "2";
    formulaDto.name = "hello";
    formulaDto.variables = [];

    beforeEach(() => {
          
        service = new FormulaServiceStub() as FormulaService;

        TestBed.configureTestingModule({
            imports: [HttpClientModule, HttpClientTestingModule],
            providers: [
                { provide: CostLibraryConfig, useFactory: () => config }
            ]
        });
    });

    it('should be created', () => {
        const repository: FormulaRepository = new FormulaRepository(service);
        expect(repository).toBeTruthy();
        expect(repository.repositoryCount).toBe(0);
    });
  
    it('should add', (done) => {
        let repository: FormulaRepository = new FormulaRepository(service);
        const spyAdd = jest.spyOn(service, 'add');

        repository.add(formula).subscribe((result) => {
            expect(result.id).toBe(formula.id);
            expect(spyAdd).toHaveBeenCalledTimes(1);
        });

        repository.add(formulaDto).subscribe((result) => {
            expect(result.id).toBe(formulaDto.id);
            expect(spyAdd).toHaveBeenCalledTimes(2);
        });        

        done();
    });
  
    it('should get', (done) => {
        const repository: FormulaRepository = new FormulaRepository(service);
        const spyGet = jest.spyOn(service, 'getById');

        repository.getById("1").subscribe((fg) => {
            expect(fg).toBeUndefined();
            expect(spyGet).toHaveBeenCalledTimes(1);            
        });

        repository.add(formula).subscribe((f) => {
            repository.getById("1").subscribe((fg) => {
            expect(fg.id).toBe("1");
            });
        });

        done();
    });

    it('should getFormulas', (done) => {
        const repository: FormulaRepository = new FormulaRepository(service);

        repository.add(formula).subscribe((f) => {
            repository.getFormulas().subscribe((result) => {
                expect(result.length).toBe(1);
                expect(result[0].id).toBe(formula.id);
            });
        });
        done();
    });

    it('should delete', (done) => {
        const repository: FormulaRepository = new FormulaRepository(service);
        const spyDelete = jest.spyOn(service, 'delete');
        repository.delete("1").subscribe((result) => {
            expect(result).toBe(true);
            expect(spyDelete).toHaveBeenCalledTimes(0);
        });


        repository.add(formula).subscribe((f) => {
            repository.delete("1").subscribe((result) => {
            expect(result).toBe(true);
            expect(spyDelete).toHaveBeenCalledTimes(1);
            });
        });
        done();
    });

    it('should update', (done) => {
        const repository: FormulaRepository = new FormulaRepository(service);
        const spyUpdate = jest.spyOn(service, 'update');

        repository.add(formula).subscribe((added) => {
            const patch = new JsonPatch();
            patch.items.push({ op: "replace", path: "/name", value: "goodbye" });
            repository.update("1", patch).subscribe((patched) => {
                expect(patched.name).toBe("goodbye");
                expect(spyUpdate).toHaveBeenCalledTimes(1);
            });
        });

        done();
    });

    it('should restore', (done) => {
        const repository: FormulaRepository = new FormulaRepository(service);
        const spyRestore = jest.spyOn(service, 'restore');
        repository.reset();
        repository.restore("1").subscribe((result) => {
            expect(spyRestore).toHaveBeenCalledTimes(1);
        });

        done();
    });
});
