import { Injectable, Inject } from '@angular/core';
import { Formula, FormulaDto, FormulaMetaData } from 'libs/ecui/shared/formulas/feature/src/lib/dto/formula';
import { Observable, Subject, of } from 'rxjs';
import { map, first} from 'rxjs/operators';
import { Assembly } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';
import { AssemblyDto, CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
//import { FormulaTools } from 'libs/twineui/estimates/feature/src/lib/components/estimate/view/formula-tools';

@Injectable({
    providedIn: 'root'
})
export class AssemblyFormulaRepository {
    private _repository: RepositoryById<Formula>;
    // private _getFormulaSubject: Subject<Formula>;
    // private _getFormulaObservable$: Observable<Formula>;
    // private _getMemberFormulaSubject: Subject<Formula>;
    // private _getMemberFormulaObservable$: Observable<Formula>;

    constructor(private _costLibraryAssemblyService: CostLibraryAssemblyService, private translation?: TranslocoService, private readonly _snackbarService?: SnackbarService, private router?: Router,) {
        // this._getFormulaSubject = new Subject<Formula>();
        // this._getFormulaObservable$ = this._getFormulaSubject.asObservable();
        // this._getMemberFormulaSubject = new Subject<Formula>();
        // this._getMemberFormulaObservable$ = this._getMemberFormulaSubject.asObservable();
    }

    get repositoryCount(): number {
        return (this._repository ? this._repository.length : 0);
    }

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
        
        if (!this._repository)
            this._repository = new RepositoryById<Formula>();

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

    getFormulas(): Observable<Formula[]> {
        if (this._repository) {
            return of(this._repository.getAll());
        }

        this._repository = new RepositoryById<Formula>();

        const loadAndCopyToRepository = map((values: AssemblyDto[]) => { values.forEach(value => this.addAssemblyToRepository(value)); return this._repository.getAll(); });

        return loadAndCopyToRepository(this._costLibraryAssemblyService.getAssemblies()).pipe(first());
    }

    getAssemblyFormulaById(assemblyId: string): Observable<Formula> {
        if (this._repository) {
            const alreadyLoaded = this._repository.getById(assemblyId);
            if (alreadyLoaded) {
                return of(alreadyLoaded);
            }
        }

        if (!this._costLibraryAssemblyService)
            return of(undefined);

        const getFormulaSubject = new Subject<Formula>();
        const getFormulaObservable$ = getFormulaSubject.asObservable();
        this._costLibraryAssemblyService.getById<AssemblyDto>(assemblyId).subscribe(assemblyDto => {
            if (assemblyDto) {
                this.addAssemblyToRepository(assemblyDto);
                const found = this._repository.getById(assemblyId);

                getFormulaSubject.next(found);
            } else {
                getFormulaSubject.next(undefined);
            }
        },
        (error) => {
          getFormulaSubject.next(undefined);
          if(error) {
            this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
            this.showSnackbar(
                this.translation.translate('errorMessageForServiceFailures.manipulateData'),
                SnackbarEntryMessageType.Error,
                SnackbarEntryActionType.None
            );
          }
        });

        return getFormulaObservable$;
    }

    getAssemblyMemberFormulaById(assemblyId: string, memberId: string): Observable<Formula> {
        if (this._repository && this._repository.firstOrDefault(item => item.id === assemblyId)) {
            return of(this._repository.getById(memberId));
        }

        if (!this._costLibraryAssemblyService)
            return of(undefined);

        const getMemberFormulaSubject = new Subject<Formula>();
        const getMemberFormulaObservable$ = getMemberFormulaSubject.asObservable();

        this._costLibraryAssemblyService.getById<AssemblyDto>(assemblyId).subscribe(assemblyDto => {
            if (assemblyDto) {
                this.addAssemblyToRepository(assemblyDto);
                const found = this._repository.firstOrDefault(f => f.id === memberId);
                getMemberFormulaSubject.next(found);
            } else {
              getMemberFormulaSubject.next(undefined);
            }
        },
        (error) => {
          getMemberFormulaSubject.next(undefined);
          if(error) {
            this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
            this.showSnackbar(
                this.translation.translate('errorMessageForServiceFailures.manipulateData'),
                SnackbarEntryMessageType.Error,
                SnackbarEntryActionType.None
            );
          }
        });

        return getMemberFormulaObservable$;
    }

    // Snackbar stuff
    public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
        this._snackbarService.show("Assemblies", messageType, message, actionType);
    }

    addAssembly(assembly: AssemblyDto): void {
        this.addAssemblyToRepository(assembly);
    }

    deleteAssembly(assembly: Assembly | AssemblyDto): void {
        if (this._repository) {
            this._repository.removeById(assembly.id);
            if (assembly.members)
                assembly.members.forEach(member => this._repository.removeById(member.id));
        }
    }

    deleteAssemblyMemberById(assemblyMemberId: string): void {
        if (this._repository) {
            this._repository.removeById(assemblyMemberId);
        }
    }
}
