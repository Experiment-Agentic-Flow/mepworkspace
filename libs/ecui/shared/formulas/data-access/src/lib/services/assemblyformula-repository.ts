import { Injectable, inject } from '@angular/core';
import { Formula, FormulaDto, FormulaMetaData } from '@hcworkspace/ecui/shared/formulas/model';
import { Observable, of } from 'rxjs';
import { map, tap} from 'rxjs/operators';
import { Assembly } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';
import { AssemblyDto, CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';

@Injectable({
  providedIn: 'root'
})
export class AssemblyFormulaRepository {
  private _repository: RepositoryById<Formula>;

  private _costLibraryAssemblyService = inject(CostLibraryAssemblyService);

  constructor() {}

  reset(): void {
    delete this._repository;
    this._repository = undefined;
  }

  private addAssemblyToRepository(assembly: AssemblyDto) {
    const formulaDto = new FormulaDto();

    Assembly.loadAssemblyFormulaIntoDto(assembly, formulaDto);
    if (!formulaDto.formulaMetaData) {
      FormulaMetaData.generateMetaData(formulaDto, undefined, []);
    }
    
    if (!this._repository) {
      this._repository = new RepositoryById<Formula>();
    }

    const formula = Formula.fromDto(formulaDto);
    if (assembly.members) {
      assembly.members.forEach(member => {
        const memberFormulaDto = new FormulaDto();

        Assembly.loadAssemblyMemberFormulaIntoDto(member, assembly, memberFormulaDto);
        if (!memberFormulaDto.formulaMetaData) {
          FormulaMetaData.generateMetaData(memberFormulaDto, formulaDto, []);
        }

        const memberFormula = Formula.fromDto(memberFormulaDto);
        this._repository.add(memberFormula);

        formula.formulaMetaData.variablesUsed = formula.formulaMetaData.variablesUsed.concat(memberFormula.formulaMetaData.variablesUsed);
      });
    }
    
    this._repository.add(formula);
  }

  getAssemblyFormulaById(assemblyId: string): Observable<Formula> {
    if (this._repository) {
      const alreadyLoadedFormula = this._repository.getById(assemblyId);
      if (alreadyLoadedFormula) {
        return of(alreadyLoadedFormula);
      }
    }

    return this._costLibraryAssemblyService.getById<AssemblyDto>(assemblyId).pipe(
      tap(assemblyDto => {
        if (assemblyDto) {
          this.addAssemblyToRepository(assemblyDto);
        }
      }),
      map(assemblyDto => {
        if (assemblyDto) {
          const foundFormula = this._repository.getById(assemblyId);
          return foundFormula;
        }
        return undefined;
      })
    );
    // TODOSS - handle http errors on the caller side
  }

  getAssemblyMemberFormulaById(assemblyId: string, memberId: string): Observable<Formula> {
    if (this._repository?.firstOrDefault(item => item.id === assemblyId)) {
      const foundFormula = this._repository.getById(memberId);
      return of(foundFormula);
    }

    return this._costLibraryAssemblyService.getById<AssemblyDto>(assemblyId).pipe(
      tap(assemblyDto => {
        if (assemblyDto) {
          this.addAssemblyToRepository(assemblyDto);
        }
      }),
      map(assemblyDto => {
        if (assemblyDto) {
          return this._repository.firstOrDefault(f => f.id === memberId);
        }
        return undefined;
      })
    );
    // TODOSS - handle http errors on the caller side
  }
  
  deleteAssembly(assembly: Assembly | AssemblyDto): void {
    if (this._repository) {
      this._repository.removeById(assembly.id);
      if (assembly.members) {
        assembly.members.forEach(member => this._repository.removeById(member.id));
      }
    }
  }

  deleteAssemblyMemberById(assemblyMemberId: string): void {
    if (this._repository) {
      this._repository.removeById(assemblyMemberId);
    }
  }
}
