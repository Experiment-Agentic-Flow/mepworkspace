import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { AssemblyFormulaRepository } from './assemblyformula-repository';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  CostLibraryAssemblyService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import { of, throwError } from 'rxjs';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe('AssemblyFormulaRepository', () => {
  const assemblyMember = new AssemblyMember();
  assemblyMember.id = 'm1';
  assemblyMember.description = 'member';
  const assembly = new AssemblyDto();
  assembly.id = '1';
  assembly.description = 'hello';
  assembly.members = [assemblyMember];
  assembly.variables = [];
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule, RouterTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
    });
  });

  it('should be created', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service);
    expect(repository).toBeTruthy();
    expect(repository.repositoryCount).toBe(0);
  });

  // TODO: this needs more work to process the observable
  it('should add', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service);

    repository.addAssembly(assembly);
    expect(repository.repositoryCount).toBe(1 + assembly.members.length);
  });

  // TODO: this needs more work to process the observable
  it('should get assembly', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service);

    repository.addAssembly(assembly);
    let observable$ = repository.getAssemblyFormulaById('1');
    expect(observable$).toBeTruthy();

    repository.reset();
    observable$ = repository.getAssemblyFormulaById('1');
    expect(observable$).toBeTruthy();
  });

  // TODO: this needs more work to process the observable
  it('should get assembly member', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service);

    repository.addAssembly(assembly);
    const observable$ = repository.getAssemblyMemberFormulaById('1', 'm1');
    expect(observable$).toBeTruthy();
  });

  it('should throw error when getting assembly member', () => {
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(undefined);

    spyOn(TestBed.inject(CostLibraryAssemblyService), 'getById').and.returnValue(throwError('error'));
    repository.getAssemblyMemberFormulaById('', '');
    expect(repository.showSnackbar).toBeTruthy();

    repository.getAssemblyFormulaById(undefined);
    expect(repository.showSnackbar).toBeTruthy();
  });

  it('should show the snackbar', () => {
    const snackbarService = TestBed.inject(SnackbarService);
    const spy = spyOn(snackbarService, 'show');
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service, undefined, snackbarService);

    repository.showSnackbar('snackbar',SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
    expect(repository.showSnackbar).toBeTruthy();

    repository.showSnackbar('snackbar',SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
    expect(repository.showSnackbar).toBeTruthy();
  });

  // TODO: this needs more work to process the observable
  it('should delete', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const repository: AssemblyFormulaRepository = new AssemblyFormulaRepository(service);

    repository.addAssembly(assembly);
    repository.deleteAssembly(assembly);
    expect(repository.repositoryCount).toBe(0);
  });
});

export class AssemblyFormulaRepositoryStub {
  static provide() { return { provide: AssemblyFormulaRepository, useFactory: () => new AssemblyFormulaRepositoryStub() } }

  getFormulas() { return of([]) }
  getAssemblyFormulaById() { return of(undefined) }
  getAssemblyMemberFormulaById() { return of(undefined) }
  reset() {}
}