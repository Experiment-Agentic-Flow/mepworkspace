import { FormulaEngineErrorReturn } from './formula-engine-error-return';
import { FormulaEngineVariableValue } from './formula-engine-variable-value';

export class EvaluatedFormulaResult {
  id: string;
  isProcedure: boolean;
  errors: FormulaEngineErrorReturn[];
  itemPropertiesUpdated: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties;
  variablesReferenced: string[];
  resultVariableValue: FormulaEngineVariableValue;
  itemPropertiesReferenced: string[];
  supportFormulasReferenced: string[];
  unitsReferenced: string[];
  userErrorMessages: string[];
  userWarningMessages: string[];

  constructor(id?: string) {
    this.id = id ?? "";
    this.isProcedure = false;
    this.errors = [];
    this.itemPropertiesUpdated = {};
    this.variablesReferenced = [];
    this.itemPropertiesReferenced = [];
    this.supportFormulasReferenced = [];
    this.unitsReferenced = [];
    this.userErrorMessages = [];
    this.userWarningMessages = [];
    //this.resultVariableValue = {};
  }
}
