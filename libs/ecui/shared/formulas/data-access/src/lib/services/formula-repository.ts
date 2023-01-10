import { Injectable, Inject } from '@angular/core';
import { FormulaDto, Formula, FormulaMetaData } from 'libs/ecui/shared/formulas/feature/src/lib/dto/formula';
import { Observable, Subject, of } from 'rxjs';
import { map, first} from 'rxjs/operators';
import { FormulaService } from './formula.service';
import { FieldUtils, RepositoryById } from '@hcworkspace/ecui/utils-common';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
//import { FormulaTools } from 'libs/twineui/estimates/feature/src/lib/components/estimate/view/formula-tools';

@Injectable({
    providedIn: 'root'
})
export class FormulaRepository {
    private _repository: RepositoryById<Formula>;
    private _getFormulaSubject: Subject<Formula>;
    
    constructor(private _formulaService: FormulaService) {

    }

    get repositoryCount(): number {
        return (this._repository ? this._repository.length : 0);
    }
    
    reset(): void {
        delete this._repository;
        this._repository = undefined;
    }

    getFormulas(): Observable<Formula[]> {
        if (this._repository) {
            return of(this._repository.getAll());
        }
    
        const loadAndCopyToRepository = map((dtos: FormulaDto[]) => {
            const repository = new RepositoryById<Formula>();            
            const formulas: Formula[] = [];
            dtos.forEach(dto => {
                if (!dto.formulaMetaData)
                    FormulaMetaData.generateMetaData(dto, undefined, []);
                const formula = Formula.fromDto(dto);
                formulas.push(formula);
                repository.add(formula);
            });
            this._repository = repository;
            return formulas;
        });
    
        return loadAndCopyToRepository(this._formulaService.getFormulas()).pipe(first());
    }

    getById(id: string): Observable<Formula> {
        if (this._repository) {
            const alreadyLoaded = this._repository.getById(id);
            if (alreadyLoaded) {
                return of(alreadyLoaded);
            }
            return of(undefined);
        }

        if (!this._formulaService)
            return of(undefined);

        if (this._getFormulaSubject)
            return this._getFormulaSubject.asObservable();
        
        this._getFormulaSubject = new Subject<Formula>();

        this.getFormulas().subscribe(formulas => {
            //formulas.forEach(formula => { if (!formula.formulaMetaData) FormulaRepository.generateMetaData(formula); });      

            const found = formulas.firstOrDefault(f => f.id === id);
            this._getFormulaSubject.next(found);
        });

        return this._getFormulaSubject.asObservable();
    }

    add(formula: Formula | FormulaDto): Observable<FormulaDto> {
        if (!this._repository)
            this._repository = new RepositoryById<Formula>();

        //let alreadyLoaded = this._repository.getById(formula.id);

        //this._repository.add(formula);
        let formulaDto: FormulaDto;

        if (formula instanceof Formula)
            formulaDto = Formula.toDto(formula);
        else
            formulaDto = formula;
        
        if (!this._formulaService)
            return of(formulaDto);
      
        return this._formulaService.add(formulaDto).pipe(map(f => {
            if (!(formula instanceof Formula))
                formula = Formula.fromDto(formulaDto);
            else
                formula.id = f.id;
            
            this._repository.add(formula);
            return f;
        }));
    }

    restore(formulaID: string): Observable<FormulaDto> {
        return this._formulaService.restore(formulaID);
    }

    delete(formulaId: string): Observable<boolean> {
        if (this._repository) {
            this._repository.removeById(formulaId);
        }

        if (!this._formulaService)
            return of(true);
      
        return this._formulaService.delete(formulaId);
    }
    
    update(id: string, patch: JsonPatch): Observable<FormulaDto> {
        // tslint:disable-next-line: prefer-const
        let formula: Formula;
        if (this._repository) {
            const formula = this._repository.getById(id);
            if (formula) {
                patch.items.forEach(item => FieldUtils.applyJsonPatch(formula, item));
            }
        }
      
        if (!this._formulaService)
            return of(formula ? Formula.toDto(formula) : new FormulaDto());

        return this._formulaService.update(id, patch);
    }

    // TODO: this is temp code!!!
    /*
    static generateMetaData(formula: FormulaDto): void  {
        let definition = formula.formulaDefinition;
        let variableInLengthOrder = [...formula.variables];
        
        variableInLengthOrder.sort((v1, v2) => v2.name.length - v1.name.length);

        let formulaMetaData = new FormulaMetaData();
        formulaMetaData.variablesUsed = [];
        formulaMetaData.formulasUsed = [];

        if (definition) {
            variableInLengthOrder.forEach(v => {
                if (definition.indexOf(v.name) >= 0) {
                    formulaMetaData.variablesUsed.push(v.name);
                    while (definition.indexOf(v.name) >= 0)
                        definition = definition.replace(v.name, "[(@)]");
                }
            });

            if (definition && definition.indexOf("testHelperFormula") >= 0) {
                formulaMetaData.formulasUsed.push("testHelperFormula");
                definition = definition.replace("testHelperFormula", "[(@)]");
            }
        }

        formula.formulaMetaData = FormulaMetaData.forDto(formulaMetaData); 
    }  
    */
}
