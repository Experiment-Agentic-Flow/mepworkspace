
import { AssemblyFormulaRepository } from './assemblyformula-repository';
import { of } from 'rxjs';

export class AssemblyFormulaRepositoryStub {
  static provide() { return { provide: AssemblyFormulaRepository, useFactory: () => new AssemblyFormulaRepositoryStub() } }

  getFormulas() { return of([]) }
  getAssemblyFormulaById() { return of(undefined) }
  getAssemblyMemberFormulaById() { return of(undefined) }
  reset() {}
}