import { environment } from '../../environments/environment';
import { FormulaEngineConfig } from '@hcworkspace/ecui/formula-engine/data-access';

export const formulaEngineConfig: FormulaEngineConfig = {
  formulaEngineURI: environment.formulaEngineURI
};
