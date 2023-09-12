import { forkJoin, Observable, of } from 'rxjs';
import {
  EvaluatableFormulas,
  EvaluatableFormula,
  FormulaEngineFormula,
  FormulaEngineVariable,
  FormulaEngineVariableValue,
  EvaluatedFormulaResult,
  CompiledFormulaResult,
  FormulaEngineErrorReturn
} from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { Variable, VariableValue, Formula, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Injectable } from '@angular/core';
import { FormulaEngineService } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

// tslint:disable: member-ordering

@Injectable({
  providedIn: 'root'
})
export class FormulaEngineManager {
  constructor(
    public formulaRepository: FormulaRepository,
    public assemblyFormulaRepository: AssemblyFormulaRepository,
    private formulaEngineService: FormulaEngineService
  ) {}
  static unitTesting = false;
  static nameOfUserErrorMessageFunctionCSharp = "ErrorMessage";
  static nameOfUserWarningMessageFunctionCSharp = "WarningMessage";
  static regExpUserErrorMessageFunctionCSharp = /\WErrorMessage\s*\(/g;
  static regExpUserWarningMessageFunctionCSharp = /\WWarningMessage\s*\(/g;
  static nameOfUserErrorMessageFunctionJS = "userErrorMessage";
  static nameOfUserWarningMessageFunctionJS = "userWarningMessage";

  static errorMessagesToString(
    error: { message: string; lineNumber: number; columnNumber: number },
    translation: { translate: (path: string) => string }
  ): string {
    let errorMessage = '';

    let lineColumn = '';

    if (error.lineNumber && error.columnNumber)
      lineColumn = translation
        ? translation.translate('formulaDefinition.errorLineColumnPrefix')
        : 'Error at Line [[lineNumber]], Column [[columnNumber]]:';
    else if (error.lineNumber)
      lineColumn = translation
        ? translation.translate('formulaDefinition.errorLinePrefix')
        : 'Error at Line [[lineNumber]]:';
    else lineColumn = translation ? translation.translate('formulaDefinition.errorPrefix') : 'Error:';

    if (error.lineNumber) {
      lineColumn = lineColumn.replaceAll('[[lineNumber]]', FormatParse.getFormattedNumberText(error.lineNumber, ''));
      lineColumn = lineColumn.replaceAll('[[columnNumber]]', FormatParse.getFormattedNumberText(error.columnNumber, ''));
    } else {
      lineColumn = '';
    }

    errorMessage += lineColumn;
    errorMessage += error.message;

    return errorMessage;
  }

  /*
    unitWithCodeToAutoFormula(unitWithCode: UnitWithCode): Formula {
        const formula = new Formula();
        formula.variables = [];
        const formulaVariable = new Variable();
        if (unitWithCode) {
            formula.name = unitWithCode.unitTypeName + " - " + unitWithCode.name;
            formula.unit = unitWithCode.code;
            formulaVariable.name = unitWithCode.unitTypeName;
            formulaVariable.unit = unitWithCode.code;
        } else {
            // this should never happen, all unit codes should be in the repository
            formula.name = "Formula returning Result with no unit"; // TODO
            formula.unit = "";
            formulaVariable.name = "Variable with no unit";
            formulaVariable.unit = "";
        }

        formula.formulaDefinition = formulaVariable.name; // the formula is simply returning the value of the single auto-created variable
        formula.variables.push(formulaVariable);

        return formula;
    }

    createAutoFormulaFromEstItem(estimateItem: EstimateItem) :Formula {
        let unitWithCode = estimateItem.estimate.units.getByKey(estimateItem.takeoffUnit);
        let formula = this.unitWithCodeToAutoFormula(unitWithCode);
        return formula;
    }

    getFormulaFromEstItem(estimateItem: EstimateItem): Observable<Formula> {
        let result: Observable<Formula>;

        if (estimateItem.formulaId) {
            result = this.formulaRepository.getById(estimateItem.formulaId);
        } else if (estimateItem.isAssemblyMember) {
            result = this.assemblyFormulaRepository.getAssemblyMemberFormulaById(estimateItem.assemblyHeaderId, estimateItem.assemblyMemberId);
        } else if (estimateItem.isAssemblyHeader) {
            result = this.assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
        } else {
            let formula = this.createAutoFormulaFromEstItem(estimateItem);
            result = of(formula);
        }

        return result;
    }

    // this will get updated when formularepository and assemblyFormulaRepository
    getFormulaFromEstItem(estimateItem): Observable<FormulaDto> {
        let formulaDto = new FormulaDto();

        if (!estimateItem.formulaDefinition && estimateItem.takeoffUnit) {
            formulaDto = this.createAutoFormula(estimateItem.takeoffUnit, estimateItem.estimate.units);
        } else {
            formulaDto.variables = estimateItem.formulaVariables;
            formulaDto.unit = estimateItem.formulaUnit;
            formulaDto.formulaDefinition = estimateItem.formulaDefinition;
        }

        return of(formulaDto);
    }
 */
  /*
    evaluate(estimateItem: EstimateItem, values: { name: string, unit: string, value: number }[]): Observable<EvaluatedFormulaResult[]> {
        const feValues = values.map(v => new FormulaEngineVariableValue(v.name, v.unit, v.value));
        const units = estimateItem.estimate.units;
        const results: EvaluatedFormulaResult[] = [];

            const getFormulas$: Observable<Formula>[] = [];
            let getFormula$ = this.getFormulaFromEstItem(estimateItem);

            getFormulas$.push(getFormula$);

            if (estimateItem.isAssemblyHeader) {
              estimateItem.childItems.forEach(member => {
                getFormula$ = this.getFormulaFromEstItem(member);
                getFormulas$.push(getFormula$);
            });
            }

            const allFormulas$ = forkJoin(getFormulas$);

            const allResults$ = allFormulas$.pipe(
              switchMap(formulas =>
                forkJoin(formulas.map(formula =>
                    formula && formula.formulaDefinition ?
                    this.formulaEngineService.evaluateFormula(
                    this.convertToEvaluatableFormula(
                      new FormulaEngineFormula(
                        formula.id,
                        formula.name,
                        formula.unit,
                        formula.formulaDefinition,
                        formula.variables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum))
                      ),
                      feValues
                    )
                  ) : of(this.emptyFormulaEvaluateResult(formula))
                )
              )
              )
            );

            return allResults$;
    }
*/
  evaluateFormulas(
    formulas: Formula[],
    variables: Variable[],
    values: VariableValue[],
    getUnitByKey: (unit: string) => UnitWithCode
  ): Observable<EvaluatedFormulaResult[]> {
    const feValues = values.map(v => new FormulaEngineVariableValue(v.name, v.value, v.unit));
    const feVariables = variables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum));

    let evaluateLocally = true;

    formulas.forEach(formula => {
      if (evaluateLocally) {
        if ( ! FormulaEngineManager.canEvaluateLocally(formula, variables)) {
          evaluateLocally = false;
        } 
      }
    });

    if (evaluateLocally) {
        const results: EvaluatedFormulaResult[] = [];
        formulas.forEach(formula => {
            if (evaluateLocally) {
                const result = FormulaEngineManager.evaluateFormulaLocally(formula, variables, values, getUnitByKey);
                if (result?.errors.length !== 0)
                    evaluateLocally = false;

                results.push(result);
            }
        });

        if (evaluateLocally)
            return of(results);
    }

    const fefs = formulas.map(
      formula => new FormulaEngineFormula(formula.id, formula.name, formula.unit, formula.formulaDefinition, undefined)
    );

    const efs = this.convertToEvaluatableFormulas(fefs, feVariables, feValues);

    return this.formulaEngineService.evaluateFormulas(efs);
  }

  evaluateFormula(
    formula: Formula,
    values: VariableValue[],
    getUnitByKey: (unit: string) => UnitWithCode
  ): Observable<EvaluatedFormulaResult> {
    if (FormulaEngineManager.canEvaluateLocally(formula)) {
        const result = FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, values, getUnitByKey);
        if (result?.errors.length == 0)
            return of(result);
    }

    const feValues = values.map(v => new FormulaEngineVariableValue(v.name, v.value, v.unit));
    const ef = this.convertToEvaluatableFormula(
      new FormulaEngineFormula(
        formula.id,
        formula.name,
        formula.unit,
        formula.formulaDefinition,
        formula.variables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum))
      ),
      feValues
    );

    return this.formulaEngineService.evaluateFormula(ef);
  }

  validateFormula(formula: Formula): Observable<CompiledFormulaResult> {
    //let supportFormulaNames = []; // TODO get list of formula names

    const result$ = formula.formulaDefinition
      ? this.formulaEngineService.validateFormula(
          this.convertToEvaluatableFormula(
            new FormulaEngineFormula(
              formula.id,
              formula.name,
              formula.unit,
              formula.formulaDefinition,
              formula.variables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum))
            ),
            []
          )
        )
      : of(this.emptyFormulaValidateResult(formula));
    //let result = FormulaTools.validateFormulaSimulate(formula, supportFormulaNames);

    return result$;
  }

  validateFormulas(
    formulas: Formula[],
    formulaVariables: Variable[]
  ): Observable<{ [id: string]: CompiledFormulaResult }> {
    //let supportFormulaNames = []; // TODO get list of formula names
    const fevs = formulaVariables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum));

    const result$ = this.formulaEngineService.validateFormulas(
      this.convertToEvaluatableFormulas(
        formulas.map(
          formula =>
            new FormulaEngineFormula(formula.id, formula.name, formula.unit, formula.formulaDefinition, undefined)
        ),
        fevs,
        []
      )
    );

    return result$;
  }

  convertToEvaluatableFormulas(
    formulas: FormulaEngineFormula[],
    variables: FormulaEngineVariable[],
    values: FormulaEngineVariableValue[]
  ): EvaluatableFormulas {
    const evaluatableFormulas = new EvaluatableFormulas();
    evaluatableFormulas.formulas = formulas;
    evaluatableFormulas.variables = variables;
    evaluatableFormulas.values = values;
    evaluatableFormulas.supportFormulas = [];

    return evaluatableFormulas;
  }

  convertToEvaluatableFormula(formula: FormulaEngineFormula, values: FormulaEngineVariableValue[]): EvaluatableFormula {
    const evaluatableFormula = new EvaluatableFormula();
    evaluatableFormula.formula = formula;
    evaluatableFormula.values = values;
    evaluatableFormula.supportFormulas = [];

    return evaluatableFormula;
  }

  // This allows the formulaEngineManager to deal with an empty formulaDefinition in a constistent fashion.
  // So instead of shipping a blank formula up to the service, we can instead just treat blank as a reasonable value.
  // The rule is that an empty definition is basically identical to a definition that returns 0.  If the
  // unit on the formula is "ft", the result is essentially '0 <ft>'.
    emptyFormulaEvaluateResult(formula: Formula): EvaluatedFormulaResult {
        const result = new EvaluatedFormulaResult();
        const id = formula ? formula.id : '';
        const unit = formula ? formula.unit : '';
        result.id = id;
        result.errors = [];
        result.itemPropertiesUpdated = {};
        result.variablesReferenced = [];
        result.userErrorMessages = [];
        result.userWarningMessages = [];
        result.resultVariableValue = new FormulaEngineVariableValue('', 0, unit);

        return result;
    }

  // This allows the formulaEngineManager to deal with an empty formulaDefinition in a constistent fashion.
  // So instead of shipping a blank formula up to the service, we can instead just treat blank as a reasonable value.
    emptyFormulaValidateResult(formula: Formula): CompiledFormulaResult {
        const result = new CompiledFormulaResult();

        return result;
    }

    static evaluateFormulaLocally(formulaIn: Formula, variablesOpt: Variable[], values: { name: string, value: number, unit: string }[], getUnitByKey: (unit: string) => UnitWithCode): EvaluatedFormulaResult {
        const variablesIn = variablesOpt ? variablesOpt : formulaIn.variables;
        const result = new EvaluatedFormulaResult(formulaIn.id);
        const isProcedure = formulaIn.formulaMetaData.isProcedure;

        if (variablesIn.length === 1 && formulaIn.formulaDefinition.trim() === variablesIn[0].name) {
          const value = values.firstOrDefault(v => v.name === variablesIn[0].name);
          if (value) {
            result.resultVariableValue = new FormulaEngineVariableValue("", value.value, formulaIn.unit);
            return result;
          }
        }

        const nameMap = FormulaEngineManager.createVariableNameMap(variablesIn.map(v => v.name));
        const valueMap: { [name: string]: { name: string, value: number, unit: string } } = {};
        values.forEach(value => {
            const identifier = nameMap[value.name];
            if (identifier)
                valueMap[identifier] = value;
        });

        const formula = FormulaEngineManager.transformForEval(formulaIn, variablesIn, nameMap);
        let definition = formula.formulaDefinition;

        // an empty formula will be treated as if it were "0"
        if (definition.trim() === "") {
            result.resultVariableValue  = new FormulaEngineVariableValue("", 0, formula.unit);
            return result;
        }

        const evaluateState = {};
        evaluateState[FormulaEngineManager.nameOfUserErrorMessageFunctionJS] = (str: string) => { 
          if (str != undefined)
              result.userErrorMessages.push(str);
        };

        evaluateState[FormulaEngineManager.nameOfUserWarningMessageFunctionJS] = (str: string) => { 
          if (str != undefined)
            result.userWarningMessages.push(str);
        };

        for (let ix = 0; ix < formula.variables.length; ++ix) {
            const variable = formula.variables[ix];
            const value = valueMap[variable.name];
            if ( ! value) {
              console.log("evaluateFormulaLocally: failed to find mayching value for " + variable.name);
            } else {
              const unit = getUnitByKey(value.unit);
              let convertedValue = value.value;
              if (unit)
                  convertedValue = convertedValue * unit.convertMultiply / unit.convertDivide;

              const indexname = "@@@" + ix + "@@@";

              while (definition.indexOf(variable.name) >= 0)
                  definition = definition.replaceAll(variable.name, indexname);

              const varRef = FormulaEngineManager.evaluationStateObjectName + "." + variable.name;
              evaluateState[variable.name] = convertedValue;
              while (definition.indexOf(indexname) >= 0)
                  definition = definition.replaceAll(indexname, varRef);
            }
        }

        definition = definition.replaceAll(this.nameOfUserErrorMessageFunctionCSharp, FormulaEngineManager.evaluationStateObjectName + "." + this.nameOfUserErrorMessageFunctionJS);
        definition = definition.replaceAll(this.nameOfUserWarningMessageFunctionCSharp, FormulaEngineManager.evaluationStateObjectName + "." + this.nameOfUserWarningMessageFunctionJS);

        let convertedValue = 0;
        try {
            const func = FormulaEngineManager.createLocalEvaluateFunction(definition, isProcedure);
            const resultValueAndError = FormulaEngineManager.evaluateWithFunction(func, evaluateState);
            
            if (!resultValueAndError.error) {
                const unit = getUnitByKey(formula.unit);
                convertedValue = resultValueAndError.result;
                if (unit)
                    convertedValue = convertedValue * unit.convertDivide / unit.convertMultiply;
            } else {
                const feerror = new FormulaEngineErrorReturn();
                feerror.message = resultValueAndError.error;
                result.errors.push(feerror);
            }
        }
        catch (error) {
            const feerror = new FormulaEngineErrorReturn();
            feerror.message = JSON.stringify(error);
            result.errors.push(feerror);
        }
        finally {
            result.resultVariableValue = new FormulaEngineVariableValue("", convertedValue, formula.unit);
        }

        return result;
    }

    // static evaluateWithEval(definition: string, evalStateIn: object): { result: number, error: string} {

    //     let evalState = evalStateIn;
    //     try {
    //         let returnValue = { result: eval(definition), error: "" };
    //         return returnValue;
    //     }
    //     catch (error) {
    //         return { result: undefined, error: "evalError" };
    //     }
    // }

    static evaluationStateObjectName = "evaluationStateObject";

    static evaluateWithFunction(func: Function, evalState: object): { result: number, error: string } {

        try {
            
            if (FormulaEngineManager.unitTesting)
              return { result: 0, error: "" };

            const result = func(evalState);
            const returnValue = { result: result, error: "" };
            return returnValue;
        }
        catch (error) {
            return { result: undefined, error: "evalError" };
        }
    }

    static createLocalEvaluateFunction(definition: string, isProcedure: boolean): Function {

        const body = ! isProcedure ? `"use strict";\r\n return ${definition};` : `"use strict";\r\n${definition}`;

        return Function(FormulaEngineManager.evaluationStateObjectName, body);
    }


    static createVariableNameMap(names: string[]):  { [name: string]: string }  {
        let map: { [name: string]: string } = {};

        let index = 1;
        names.forEach(name => {
            let identifier = "___var___" + index + "___";
            map[name] = identifier;
            ++index;
        });

        return map;
    }

    static cloneFormula(formulaIn: Formula, variablesOpt?: Variable[]): Formula {
        let variables = variablesOpt ? variablesOpt : formulaIn.variables;

        // clone variables
        variables = variables.map(v => Variable.clone(v));

        // clone formula
        let formula = new Formula();
        Object.assign(formula, formulaIn);
        formula.variables = variables;

        return formula;
    }

    static transformForEval(formulaIn: Formula, variablesOpt: Variable[], variableNameMap: { [name: string]: string } ): Formula {
        let variables = variablesOpt ? variablesOpt : formulaIn.variables;
        const formula = FormulaEngineManager.cloneFormula(formulaIn, variables);

        variables = formula.variables;
        try {
            let definition = formula.formulaDefinition ? FormulaTools.removeComments(formula.formulaDefinition) : "";
            let results = FormulaTools.replaceStrings(definition);

            definition = results.result;

            let variableInLengthOrder = [...variables];
            variableInLengthOrder.sort((v1, v2) => v2.name.length - v1.name.length);
            variableInLengthOrder.forEach(v => {
                const replacement = variableNameMap[v.name];
                if (definition && replacement) {
                    while (definition.indexOf(v.name) >= 0) {
                        definition = definition.replaceAll(v.name, replacement);
                    }
                }
                v.name = replacement;
            });

            // restore strings
            formula.formulaDefinition = FormulaTools.restoreStrings(definition, results.replaced);
        } catch (error) {
            console.log("transformForEval:" + JSON.stringify(error));
        }

        return formula;
    }

    static canEvaluateLocally(formula: Formula, variablesOpt?: Variable[]): boolean  {
        let canEvaluate = true;
        const variables = variablesOpt ? variablesOpt : formula.variables;

        // this will ensure that we call the formula engine service and get error results from it
        if (formula.formulaMetaData?.errors?.length > 0)
            return false;

        // see if this is an auto-formula.  If so, we can definitely evaluate as JS
        if (variables.length === 1 && formula.formulaDefinition.trim() === variables[0].name)
          return true;

        let definition = formula.formulaDefinition ? FormulaTools.removeComments(formula.formulaDefinition) : "";

        // an empty formula will be treated as if it were "0"
        if (definition.trim() === "")
          return true;

        // add space at start and end to eleminate need to test for start and end of text in regexp
        definition = " " + definition + " ";

        const variableInLengthOrder = [...variables];

        variableInLengthOrder.sort((v1, v2) => v2.name.length - v1.name.length);

        // remove strings
        const results = FormulaTools.replaceStrings(definition);
        definition = results.result;

        variableInLengthOrder.forEach(v => {
            if (definition.indexOf(v.name) >= 0) {
                while (definition.indexOf(v.name) >= 0)
                    definition = definition.replaceAll(v.name, "[(@)]");
            }
        });

        definition = definition.replace(/\Wvar\s+/g, "");
        definition = definition.replace(/\Wif\s*\(/g, "(");
        definition = definition.replace(/\Wwhile\s*\(/g, "(");
        definition = definition.replace(/\Wdo\s+\{/g, "{");
        definition = definition.replace(/\Wfor\s*\(/g, "(");
        definition = definition.replace(/\Wreturn[\(;\s]/g, "");
        definition = definition.replace(this.regExpUserErrorMessageFunctionCSharp, "(");
        definition = definition.replace(this.regExpUserWarningMessageFunctionCSharp, "(");
        
        definition = definition.removeDiacritics();

        // we did the following: 1) removed comments, 2) transformed strings to [[n]] and
        // transformed variable refs to [(@)] 3) transformed common keywords 4) transformed any remaining letters (which might be accented!) to [a-zA-Z].
        // So if we find any letters or _ now, then we have an expression we cannot evaluate because it might contains
        // 'if' logic or 'while' or 'for' or other keywords or function calls etc. 
        // Our "local" evaluation only works on simple expressions.  In theory we could handle "if" logic since C# if statements
        // are javacript 'if' statements are largely compatible.    

        let match = definition.match(/[_a-zA-Z]+/);
        if (match)
            canEvaluate = false;

        return  canEvaluate;
    }


  // future code
  /*
    evaluate2(formulaEngineIdLookups: FormulaEngineIdLookup[], values: { name: string, unit: string, value: number }[]): Observable<EvaluatedFormulaResult[]> {
        const feValues = values.map(v => new FormulaEngineVariableValue(v.name, v.unit, v.value));

        const results: EvaluatedFormulaResult[] = [];

            const getFormulas$: Observable<Formula>[] = [];

            formulaEngineIdLookups.forEach(lookup => {
                let getFormula$ = this.getFormulaFromLookup(lookup);
                getFormulas$.push(getFormula$);
            });

            const allFormulas$ = forkJoin(getFormulas$);

            const allResults$ = allFormulas$.pipe(
              switchMap(formulas =>
                forkJoin(formulas.map(formula =>
                    formula.formulaDefinition ?
                    this.formulaEngineService.evaluateFormula(
                    this.convertToEvaluatableFormula(
                      new FormulaEngineFormula(
                        formula.id,
                        formula.name,
                        formula.unit,
                        formula.formulaDefinition,
                        formula.variables.map(v => new FormulaEngineVariable(v.name, v.unit, v.minimum, v.maximum))
                      ),
                      feValues
                    )
                  ) : of(this.emptyFormulaEvaluateResult(formula))
                )
              )
              )
            );

            return allResults$;
    }

    getFormulaFromLookup(formulaEngineIdLookup: FormulaEngineIdLookup): Observable<Formula> {
        let result: Observable<Formula>;

        if (formulaEngineIdLookup.formulaId) {
            result = this.formulaRepository.getById(formulaEngineIdLookup.formulaId);
        } else if (formulaEngineIdLookup.assemblyMemberId) {
            result = this.assemblyFormulaRepository.getAssemblyMemberFormulaById(formulaEngineIdLookup.assemblyId, formulaEngineIdLookup.assemblyMemberId);
        } else if (formulaEngineIdLookup.assemblyId) {
            result = this.assemblyFormulaRepository.getAssemblyFormulaById(formulaEngineIdLookup.assemblyId);
        } else {
            let formula = this.unitWithCodeToAutoFormula(formulaEngineIdLookup.unitWithCode);
            result = of(formula);
        }

        return result;
    }
    */
}
/* future code
export class FormulaEngineIdLookup {
    public unitWithCode: UnitWithCode;
    public formulaId: string;
    public assemblyId: string;
    public assemblyMemberId: string;
}
*/
