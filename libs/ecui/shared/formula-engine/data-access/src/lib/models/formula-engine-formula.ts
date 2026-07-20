import { FormulaEngineVariable } from './formula-engine-variable';

export class FormulaEngineFormula {
  id: string;
  name: string;
  unit: string;
  dataType: number;
  definition: string;
  formulaLanguage: number;
  variables: FormulaEngineVariable[];

  constructor(
    id: string,
    name: string,
    unit: string,
    definition: string,
    variables: FormulaEngineVariable[],
    dataType: number = 0,
    formulaLanguage: number = 0
  ) {
    this.id = id;
    this.name = name;
    this.unit = unit;
    this.definition = definition;
    this.variables = variables;
    this.formulaLanguage = formulaLanguage;
    this.dataType = dataType;
  }
}
