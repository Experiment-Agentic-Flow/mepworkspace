import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { FormulaService } from './formula.service';
import { FormulaRepository } from './formula-repository';
import { Formula, FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe('FormulaRepository', () => {
  let service: FormulaService;
  let formula: Formula;
  let formulaDto: FormulaDto;

  beforeEach(() => {
    jest.resetAllMocks();

    formula = new Formula();
    formula.id = '1';
    formula.name = 'hello';
    formula.variables = [];

    formulaDto = new FormulaDto();
    formulaDto.id = '2';
    formulaDto.name = 'hello';
    formulaDto.variables = [];

    service = {
      getFormulas: () => of([]),
      add: (value: FormulaDto) => of(value),
      update: (id: string, patch: JsonPatch) => of({ id } as FormulaDto),
      delete: (id: string) => of(true),
      restore: (id: string) => of({ id } as FormulaDto),
    } as unknown as FormulaService;

    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
  });

  describe('repositoryCount', () => {
    it('should return 0 when repository has not been loaded', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      expect(repository).toBeTruthy();
      expect(repository.repositoryCount).toBe(0);
    });

    it('should return correct count when formulas have been added', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      repository.add(formula).subscribe();
      repository.add(formulaDto).subscribe();
      expect(repository.repositoryCount).toBe(2);
    });
  });

  describe('add', () => {
    it('should add Formula instance to repository and return it via service when a Formula is provided', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyAdd = jest.spyOn(service, 'add');

      let result: FormulaDto;
      repository.add(formula).subscribe((r) => {
        result = r;
      });

      expect(result.id).toBe(formula.id);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(repository.repositoryCount).toBe(1);
    });

    it('should add FormulaDto to repository and return it via service when a FormulaDto is provided', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyAdd = jest.spyOn(service, 'add');

      let result: FormulaDto;
      repository.add(formulaDto).subscribe((r) => {
        result = r;
      });

      expect(result.id).toBe(formulaDto.id);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(repository.repositoryCount).toBe(1);
    });
  });

  describe('getById', () => {
    it('should return formula when formula exists in repository', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      repository.add(formula).subscribe();

      let result: Formula;
      repository.getById('1').subscribe((fg) => {
        result = fg;
      });

      expect(result).toBeTruthy();
      expect(result.id).toBe('1');
      expect(result.name).toBe('hello');
    });

    it('should return undefined when formula id does not exist in repository', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      repository.add(formula).subscribe();

      let result: Formula;
      repository.getById('nonexistent').subscribe((fg) => {
        result = fg;
      });

      expect(result).toBeUndefined();
    });
  });

  describe('getFormulas', () => {
    it('should return all added formulas when formulas have been added to repository', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      repository.add(formula).subscribe();

      let formulas: Formula[];
      repository.getFormulas().subscribe((result) => {
        formulas = result;
      });

      expect(formulas.length).toBe(1);
      expect(formulas[0].id).toBe(formula.id);
    });

    it('should load formulas from service when repository is not yet initialized', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyGetFormulas = jest.spyOn(service, 'getFormulas');

      let formulas: Formula[];
      repository.getFormulas().subscribe((result) => {
        formulas = result;
      });

      expect(formulas).toEqual([]);
      expect(spyGetFormulas).toHaveBeenCalledTimes(1);
    });
  });

  describe('delete', () => {
    it('should delegate to service delete and return true when repository is not loaded', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyDelete = jest.spyOn(service, 'delete');

      let result: boolean;
      repository.delete('1').subscribe((r) => {
        result = r;
      });

      expect(result).toBe(true);
      expect(spyDelete).toHaveBeenCalledTimes(1);
      expect(spyDelete).toHaveBeenCalledWith('1');
    });

    it('should remove formula from repository and delegate to service when formula exists in repository', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyDelete = jest.spyOn(service, 'delete');
      repository.add(formula).subscribe();

      let result: boolean;
      repository.delete('1').subscribe((r) => {
        result = r;
      });

      expect(result).toBe(true);
      expect(spyDelete).toHaveBeenCalledTimes(1);
      expect(spyDelete).toHaveBeenCalledWith('1');
      expect(repository.repositoryCount).toBe(0);
    });
  });

  describe('update', () => {
    it('should apply patch locally to cached formula and delegate to service when formula exists in repository', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyUpdate = jest.spyOn(service, 'update');
      repository.add(formula).subscribe();

      const patch = new JsonPatch();
      patch.items.push({ op: 'replace', path: '/name', value: 'goodbye' });

      let updateResult: FormulaDto;
      repository.update('1', patch).subscribe((r) => {
        updateResult = r;
      });

      expect(updateResult).toBeTruthy();
      expect(updateResult.id).toBe('1');
      expect(spyUpdate).toHaveBeenCalledTimes(1);
      expect(spyUpdate).toHaveBeenCalledWith('1', patch);

      let cachedFormula: Formula;
      repository.getById('1').subscribe((f) => {
        cachedFormula = f;
      });
      expect(cachedFormula.name).toBe('goodbye');
    });

    it('should delegate to service without local patch when repository is not loaded', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyUpdate = jest.spyOn(service, 'update');

      const patch = new JsonPatch();
      patch.items.push({ op: 'replace', path: '/name', value: 'goodbye' });

      let updateResult: FormulaDto;
      repository.update('1', patch).subscribe((r) => {
        updateResult = r;
      });

      expect(updateResult).toBeTruthy();
      expect(spyUpdate).toHaveBeenCalledTimes(1);
      expect(spyUpdate).toHaveBeenCalledWith('1', patch);
    });
  });

  describe('restore', () => {
    it('should delegate to service restore and return result when restore is called', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      const spyRestore = jest.spyOn(service, 'restore');
      repository.reset();

      let result: FormulaDto;
      repository.restore('1').subscribe((r) => {
        result = r;
      });

      expect(result).toBeTruthy();
      expect(result.id).toBe('1');
      expect(spyRestore).toHaveBeenCalledTimes(1);
      expect(spyRestore).toHaveBeenCalledWith('1');
    });
  });

  describe('reset', () => {
    it('should clear repository and reset count to 0 when reset is called after adding formulas', () => {
      const repository: FormulaRepository = new FormulaRepository(service);
      repository.add(formula).subscribe();
      expect(repository.repositoryCount).toBe(1);

      repository.reset();

      expect(repository.repositoryCount).toBe(0);
    });
  });
});
