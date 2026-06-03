import { FormulaEngineErrorReturn } from './formula-engine-error-return';

export class CompiledFormulaResult {
  id: string;
  isProcedure: boolean;
  errors: FormulaEngineErrorReturn[];
  itemPropertiesReferenced: string[];
  variablesReferenced: string[];
  supportFormulasReferenced: string[];
  unitsReferenced: string[];
  itemPropertiesUpdated: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties;

  constructor() {
    this.id = null;
    this.isProcedure = false;
    this.errors = [];
    this.itemPropertiesReferenced = [];
    this.variablesReferenced = [];
    this.supportFormulasReferenced = [];
    this.unitsReferenced = [];
    this.itemPropertiesUpdated = {};
  }
}
