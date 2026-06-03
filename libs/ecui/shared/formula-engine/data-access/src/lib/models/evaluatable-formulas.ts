import { FormulaEngineEvaluationMode } from './formula-engine-evaluation-mode';
import { FormulaEngineFormula } from './formula-engine-formula';
import { FormulaEngineItem } from './formula-engine-item';
import { FormulaEngineVariable } from './formula-engine-variable';
import { FormulaEngineVariableValue } from './formula-engine-variable-value';

export class EvaluatableFormulas {
  formulas: FormulaEngineFormula[];
  items: FormulaEngineItem[];
  supportFormulas: FormulaEngineFormula[];
  variables: FormulaEngineVariable[];
  values: FormulaEngineVariableValue[];
  mode: FormulaEngineEvaluationMode;
}
