import { TranslocoService } from "@ngneat/transloco";
import { Formula, FormulaMetaData, FormulaResult, Variable, VariableValue} from "@hcworkspace/ecui/shared/formulas/model";
import { UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { TwineException } from "@hcworkspace/ecui/utils-common";
import { FormulaEngineManager } from "libs/ecui/shared/estimates/feature/src/lib/components/estimate/view/formulaengine-manager";
import { TakeoffCalculatorStatus } from "./takeoff-calculator.component";
import { Subject } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

export class TakeoffCalculatorState {
    public readonly messageSeparator = "\r\n\r\n";
    public values: VariableValue[]; // keeps track of values generated from takeoff calc locallly
    public result: FormulaResult = new FormulaResult(); // input for takeoff calc
    public memberResults: VariableValue[] = []; // input for takeoff calc
    public variablesList: Variable[]; // new name for variablesList
    public formulaUnit: string;
    public status = TakeoffCalculatorStatus.None;
    public unitMismatch: boolean;
    public formulaNotFound: boolean;
    public autoFormulaLoaded: boolean;
    public errorArgs: string[];
    public isAssemblyHeader: boolean;
    public assemblyMemberCalculationResults: FormulaResult[] = [];
    public assemblyHeaderError: string;
    //private _errorMessage: string;
    //private _warningMessage: string;
    //public unitByCodeRepository: RepositoryByKey<UnitWithCode>;
    private itemUnit: string;
    private itemDescription: string;
    private _primaryErrorMessage: string;
    private _memberErrorMessages: {id: string; label: string, message: string}[];
    private _primaryWarningMessage: string;
    private _memberWarningMessages: {id: string; label: string, message: string}[];
    public formulaCalculationCompleteSubject = new Subject<{formulaId: string; }>();
    public formulaCalculationComplete$ = this.formulaCalculationCompleteSubject.asObservable();

    constructor(public translation: TranslocoService, public formulaEngineManager: FormulaEngineManager, public canConvertUnits: (unit1: string, unit2: string) => boolean) {
      this.memberResults = [];
      this.status = TakeoffCalculatorStatus.None;
      this.unitMismatch = false;
      this.formulaNotFound = false;
      this.autoFormulaLoaded = false;
      this._primaryErrorMessage = "";
      this._primaryWarningMessage = "";
      this._memberErrorMessages = [];
      this._memberWarningMessages = [];
    }

    // TODO: would be nice to generalize this for all services
    static getErrorMessageFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
      if (error.status && typeof error.status === "number") {
        const keyMessage = "httpStatus.message.errorFormulaService";
        const keyCode = "httpStatus.code." + error.status.toString();
        const errorMessage = translation.translate(keyMessage);
        const errorCode = translation.translate(keyCode);
        
        return errorMessage + ": " + errorCode;
      }

    return error.message;
    }

    clear() {
        this.result = new FormulaResult();
        this.values = [];
        this.variablesList = [];
        this.clearErrorMessage();
        this.unitMismatch = false;
        this.status = TakeoffCalculatorStatus.None;
        this.errorArgs = undefined;
        this.formulaNotFound = false;
        this._memberErrorMessages = [];
    }

    prepareForLoad(itemDescription: string, itemUnit: string) {
      this.itemDescription = itemDescription ?? "";
      this.itemUnit = itemUnit ?? "";
      this.formulaUnit = "";
      //this.takeoffCalculatorEstimateItem = estimateItem;
      this.status = TakeoffCalculatorStatus.Loading;
      this.unitMismatch = false;
      this.formulaNotFound = false;
      this.autoFormulaLoaded = false;
      this.isAssemblyHeader = false;
      this.errorArgs = undefined;
      this._primaryErrorMessage = "";
      this._primaryWarningMessage = "";
      this._memberErrorMessages = [];
      //this._memberWarningMessages = [];
    }

    itemUnitChanged(itemUnit: string) {
      this.itemUnit = itemUnit ?? "";
      this.unitMismatch = ! this.canConvertUnits(this.formulaUnit, this.itemUnit);
    }

    formulaLoaded(formula: Formula) {
        try {
            this.formulaUnit = formula.unit;
            this.result = new FormulaResult(formula.id, formula.name, 0, formula.unit);
            this.status = TakeoffCalculatorStatus.None;
            // variables always defined
            //if (formula.variables) 
            {
                this.values = formula.variables.map(v => Variable.toVariableValue(v));
            }
            this.unitMismatch = ! this.canConvertUnits(this.formulaUnit, this.itemUnit);

            let variables = [...formula.variables.sort((v1, v2) => v1.order - v2.order)];
            if (formula.formulaMetaData) {
                const formulaMetaData: FormulaMetaData = formula.formulaMetaData;//JSON.parse(formulaDto.formulaMetaData);
                if (formulaMetaData?.variablesUsed) {
                    variables = variables.filter(v => formulaMetaData.variablesUsed.indexOf(v.name) >= 0);
                }
            }

            this.variablesList = variables;
            this._primaryErrorMessage = "";
            this._primaryWarningMessage = "";
            this._memberErrorMessages = [];
            this._memberWarningMessages = [];
            this.result.value = undefined;

        } catch (error) {
            TwineException.logException(error);
        }
    }
/*
    canConvertUnits(fromUnit: string, toUnit: string): boolean {
      let convertible = true;
      if (fromUnit != toUnit) {
        let unitWithCodeFrom = this.unitByCodeRepository.getByKey(fromUnit);
        let unitWithCodeTo = this.unitByCodeRepository.getByKey(toUnit);

        convertible = UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo);
      }

      return convertible;
    }
*/

    translate(key: string): string {
      let value = key;
      if (this.translation)
        value = this.translation.translate("takeoffCalculator." + key);
        
      return value;
    }

    appendToMessage(message: string, append: string) {
      if (message)
        message += this.messageSeparator;

      message += append;

      return message;
    }

    get warningMessage(): string {
        let warningMessage = "";
        if (this.autoFormulaLoaded && this.formulaNotFound) {
          const message = this.translate("failedToLoadFormulaSoLoadedAuto");
          warningMessage = this.appendToMessage(warningMessage, message.replace("[[0]]", this.itemDescription ?? ""));
        } else if (this.formulaNotFound) {
          const key = this.isAssemblyHeader ? "memberItemDeletedOnHeader" : "memberItemDeleted";
          const message = this.translate(key);
          
          warningMessage = this.appendToMessage(warningMessage, message.replace("[[0]]", this.errorArgs?.join(', ') ?? ""));
        }

        if (this._primaryWarningMessage) {
          warningMessage = this.appendToMessage(warningMessage, this._primaryWarningMessage);
        }

        this._memberWarningMessages.forEach(mem => {
            let message = "";
            if (mem.label)
                message += mem.label + " -\r\n";
            if (mem.message)
                message += mem.message;
            
            warningMessage = this.appendToMessage(warningMessage, message);
        });

        return warningMessage;
    }

    get errorMessage(): string {
        let errorMessage = this._primaryErrorMessage ?? "";

        if (this.unitMismatch) {
            const message = this.translate("unitsNotConvertible");
            if (errorMessage)
                errorMessage += "\r\n";
            errorMessage += message.replace("[[0]]", this.result?.unit ?? "").replace("[[1]]", this.itemUnit ?? "");
        }

        this._memberErrorMessages.forEach(mem => {
            let message = "";
            if (mem.label)
                message += mem.label + " -\r\n";
            if (mem.message)
                message += mem.message;

            if (message)
                errorMessage = this.appendToMessage(errorMessage, message);
        });
        
        return errorMessage;
    }

    // this for cases where something strange happens and an external user of this class has to set an error message.  Normally, the error
    // massage is handled by the takeoffCalculatorState itself.
    setErrorMessage(text: string) {
        this._primaryErrorMessage = text ?? "";
        this._memberErrorMessages = [];
    }

    clearErrorMessage() {
        this._primaryErrorMessage = "";
        this._memberErrorMessages = [];
    }

    calculateQuantityResultMultiple(formulas: Formula[], variables: Variable[], values: VariableValue[], memberResults: FormulaResult[], getUnitByKey: (unit: string) => UnitWithCode) {
        if ( ! formulas || formulas.any(f => f == undefined)) {
          TwineException.logException({});
          this.status = TakeoffCalculatorStatus.None;
          return;        
        }

        try {
            if (values) {
                values.forEach(valueSrc => {
                    const valueDst = this.values.firstOrDefault(v => v.name === valueSrc.name);
                    if (valueDst)
                        valueDst.value = valueSrc.value;
                });
            }

            this.status = TakeoffCalculatorStatus.Calculating;
            if (memberResults)
                memberResults.forEach(member => member.value = 0);

            this._primaryErrorMessage = "";
            this._memberErrorMessages = [];
            this.assemblyHeaderError = '';

            this.formulaEngineManager.evaluateFormulas(formulas, variables, values, getUnitByKey).subscribe(results => {
                this.status = TakeoffCalculatorStatus.None;

                if (results && results.length && results[0]) {
                    let result = results[0];
                    this.result = new FormulaResult(formulas[0].id, formulas[0].name, result.resultVariableValue?.value ?? 0,  /* result?.resultVariableValue?.unit ?? "" */ (result?.resultVariableValue?.unit && result?.resultVariableValue?.unit === "") ? result?.resultVariableValue?.unit : formulas[0].unit); // TODO fix: Formula service returning null for resultVariableValue unit

                    if (result.errors?.length) {
                        this._primaryErrorMessage = this.appendToMessage(this._primaryErrorMessage, result.errors.map(e => e.message).join(this.messageSeparator));
                    }

                    if (result.userErrorMessages?.length) {
                        this._primaryWarningMessage = this.appendToMessage(this._primaryWarningMessage, result.userErrorMessages.join(this.messageSeparator));
                    }

                    this.assemblyHeaderError = this._primaryErrorMessage;

                    for (let index = 0; index < memberResults.length; ++index) {
                        const memberResult = memberResults[index];
                        
                        result = results[index + 1];
                        if (result?.errors?.length || result?.userErrorMessages?.length) {
                            const memberName = memberResult.name;
                            this._memberErrorMessages = [];
                            let message = "";
                            if (result?.errors?.length) {
                                message = result.errors.map(e => e.message).join(this.messageSeparator);
                            }
                            
                            if (result?.userErrorMessages) {
                                message = this.appendToMessage(message, result.userErrorMessages.join(this.messageSeparator));
                            }

                            this._memberErrorMessages.push({id: memberResult.id, label: memberName, message: message});
                        }  

                        if (result?.userWarningMessages?.length) {
                            const memberName = memberResult.name;
                            this._memberWarningMessages = [];
                            let message = result.userErrorMessages.join(this.messageSeparator);

                            this._memberErrorMessages.push({id: memberResult.id, label: memberName, message: message});
                        }  

                        memberResult.value = result?.resultVariableValue?.value ?? 0;
                        memberResult.unit = result?.resultVariableValue?.unit ?? "";
                    }

                    this.formulaCalculationCompleteSubject.next({formulaId: formulas[0].id});
                }
            },
            error => {
                this.status = TakeoffCalculatorStatus.None;
                if (error && error.name === "HttpErrorResponse" && typeof(error.status) === "number")
                    this._primaryErrorMessage = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(this.translation, error);
                else
                    this._primaryErrorMessage = JSON.stringify(error);
            });
        } catch (error) {
            TwineException.logException(error);
            this.status = TakeoffCalculatorStatus.None;
        }
    }

    calculateQuantityResultSingle(formula: Formula, values: VariableValue[], getUnitByKey: (unit: string) => UnitWithCode) {

        try {
            if ( ! formula) {
              TwineException.logException({});
              this.status = TakeoffCalculatorStatus.None;
            } else if ( ! formula.formulaDefinition) {
                const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
                this.result = new FormulaResult(formula.id, formula.name, result.resultVariableValue.value ?? 0, result.resultVariableValue.unit ?? "");
                this.formulaCalculationCompleteSubject.next({formulaId: formula.id});
              } else {
                values.forEach(valueSrc => {
                    const valueDst = this.values.firstOrDefault(v => v.name === valueSrc.name);
                    if (valueDst)
                        valueDst.value = valueSrc.value;
                });

                this.status = TakeoffCalculatorStatus.Calculating;
                this._primaryErrorMessage = "";
                this._primaryWarningMessage = "";
                this._memberErrorMessages = [];
                this._memberWarningMessages = [];

                this.formulaEngineManager.evaluateFormula(formula, values, getUnitByKey).subscribe(result => {
                    this.status = TakeoffCalculatorStatus.None;
                    if (result) {
                        if (result.errors?.length && !this._primaryErrorMessage.includes(result.errors.map(e => e.message).join(this.messageSeparator))) {
                            this._primaryErrorMessage = this.appendToMessage(this._primaryErrorMessage, result.errors.map(e => e.message).join(this.messageSeparator));
                        }

                        if (result.userErrorMessages?.length) {
                            this._primaryErrorMessage = this.appendToMessage(this._primaryErrorMessage, result.userErrorMessages.join(this.messageSeparator));
                        }

                        if (result.userWarningMessages?.length) {
                            this._primaryWarningMessage = this.appendToMessage(this._primaryWarningMessage, result.userWarningMessages.join(this.messageSeparator));
                        }  

                        this.result = new FormulaResult(formula.id, formula.name, result.resultVariableValue?.value ?? 0, result.resultVariableValue?.unit ?? /* "" */ formula.unit); // TODO fix: Formula service returning null for resultVariableValue unit
                        this.formulaCalculationCompleteSubject.next({formulaId: formula.id});
                    }
                },
                error => {
                    this.status = TakeoffCalculatorStatus.None;
                    if (error && error.name === "HttpErrorResponse" && typeof(error.status) === "number")
                        this._primaryErrorMessage = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(this.translation, error);
                    else
                        this._primaryErrorMessage = JSON.stringify(error);
                });
            }
        } catch (error) {
            TwineException.logException(error);
            this.status = TakeoffCalculatorStatus.None;
        }
    }

    calculateQuantityResult(formulas: Formula[], values: VariableValue[], memberResults: FormulaResult[], getUnitByKey: (unit: string) => UnitWithCode) {
        // Let calculateQuantityResultXXX catch error
        if (formulas && formulas.length > 0) {
            if (formulas.length === 1) {
                this.calculateQuantityResultSingle(formulas[0], values, getUnitByKey);
            } else {
                this.calculateQuantityResultMultiple(formulas, formulas[0].variables, values, memberResults, getUnitByKey);
            }
        }
    }
}
