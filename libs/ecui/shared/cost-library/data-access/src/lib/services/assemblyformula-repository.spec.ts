import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AssemblyFormulaRepository } from './assemblyformula-repository';
import { CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';

describe('AssemblyFormulaRepository', () => {
  const assemblyMember = new AssemblyMember();
  assemblyMember.id = 'm1';
  assemblyMember.description = 'member';
  const assembly = new AssemblyDto();
  assembly.id = '1';
  assembly.description = 'header';
  assembly.members = [assemblyMember];
  assembly.variables = [];
  let costLibraryAssemblyService: jest.Mocked<CostLibraryAssemblyService>;
  let repository: AssemblyFormulaRepository;

  beforeEach(() => {
    costLibraryAssemblyService = {
      getById: jest.fn()
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: CostLibraryAssemblyService, useValue: costLibraryAssemblyService }
      ]
    });

    repository = TestBed.inject(AssemblyFormulaRepository);
  });

  describe('reset', () => {
    it('should clear cached repository and force reload', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let formula: any;
      repository.getAssemblyFormulaById('1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();

      repository.reset();

      // After reset the service must be called again
      costLibraryAssemblyService.getById.mockReset();
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let reloaded: any;
      repository.getAssemblyFormulaById('1').subscribe(f => reloaded = f);
      tick();
      expect(reloaded).toBeTruthy();
      expect(costLibraryAssemblyService.getById).toHaveBeenCalled();
    }));
  });

  describe('getAssemblyFormulaById', () => {
    it('should load and cache formula', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let formula: any;
      repository.getAssemblyFormulaById('1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();

      // second call should return cached value and not call service again
      costLibraryAssemblyService.getById.mockReset();
      let cached: any;
      repository.getAssemblyFormulaById('1').subscribe(f => cached = f);
      tick();
      expect(cached).toBeTruthy();
      expect(costLibraryAssemblyService.getById).not.toHaveBeenCalled();
    }));

    it('should propagate errors from the service', fakeAsync(() => {
      const err = new Error('not found');
      costLibraryAssemblyService.getById.mockReturnValue(throwError(() => err));

      let caught: any;
      repository.getAssemblyFormulaById('1').subscribe({
        next: () => fail('should not emit value'),
        error: (e) => caught = e
      });
      tick();
      expect(caught).toBe(err);
    }));

    it('should load formula when assembly has no members', fakeAsync(() => {
      const asmNoMembers = new AssemblyDto();
      asmNoMembers.id = '2';
      asmNoMembers.description = 'no members';
      asmNoMembers.members = undefined;
      asmNoMembers.variables = [];

      costLibraryAssemblyService.getById.mockReturnValue(of(asmNoMembers));

      let formula: any;
      repository.getAssemblyFormulaById('2').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();
      expect(formula.id).toBe('2');
    }));

    it('returns undefined when service returns undefined', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(undefined));

      let result: any;
      repository.getAssemblyFormulaById('1').subscribe(r => result = r);
      tick();
      expect(result).toBeUndefined();
    }));
  });

  describe('getAssemblyMemberFormulaById', () => {
    it('should return member formula when it is present', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let formula: any;
      repository.getAssemblyMemberFormulaById('1', 'm1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();
      expect(formula.id).toBe('m1');
    }));

    it('should use cached repository when it is already loaded', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      // populate cache
      let formula: any;
      repository.getAssemblyFormulaById('1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();

      // now call member lookup which should use repository without calling service
      costLibraryAssemblyService.getById.mockReset();
      let member: any;
      repository.getAssemblyMemberFormulaById('1', 'm1').subscribe(m => member = m);
      tick();
      expect(member).toBeTruthy();
      expect(costLibraryAssemblyService.getById).not.toHaveBeenCalled();
    }));

    it('returns undefined when service returns undefined', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(undefined));

      let result: any;
      repository.getAssemblyMemberFormulaById('1', 'm1').subscribe(r => result = r);
      tick();
      expect(result).toBeUndefined();
    }));
  });

  describe('deleteAssembly', () => {
    it('should remove assembly and its members when deleteAssembly is called', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let formula: any;
      repository.getAssemblyFormulaById('1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();

      // delete using AssemblyDto
      repository.deleteAssembly(assembly);

      // subsequent member lookup should reload via service
      costLibraryAssemblyService.getById.mockReset();
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let memberReloaded: any;
      repository.getAssemblyMemberFormulaById('1', 'm1').subscribe(m => memberReloaded = m);
      tick();
      // after deleting the assembly, repository should reload from service and return the member
      expect(memberReloaded).toBeTruthy();
      expect(costLibraryAssemblyService.getById).toHaveBeenCalled();
    }));
  });

  describe('deleteAssemblyMemberById', () => {
    it('should remove only the member when deleteAssemblyMemberById is called', fakeAsync(() => {
      costLibraryAssemblyService.getById.mockReturnValue(of(assembly));

      let formula: any;
      repository.getAssemblyFormulaById('1').subscribe(f => formula = f);
      tick();
      expect(formula).toBeTruthy();
      repository.deleteAssemblyMemberById('m1');

      // subsequent member lookup should return undefined from repository and not call service
      costLibraryAssemblyService.getById.mockReset();

      let memberReloaded: any;
      repository.getAssemblyMemberFormulaById('1', 'm1').subscribe(m => memberReloaded = m);
      tick();
      expect(memberReloaded).toBeUndefined();
      expect(costLibraryAssemblyService.getById).not.toHaveBeenCalled();
    }));
  });

  describe('general', () => {
    it('should not throw when delete methods run on an empty repository', () => {
      const repo = TestBed.inject(AssemblyFormulaRepository);

      expect(() => repo.deleteAssembly(assembly)).not.toThrow();
      expect(() => repo.deleteAssemblyMemberById('m1')).not.toThrow();
    });
  });
});
