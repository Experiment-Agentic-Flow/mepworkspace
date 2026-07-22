import { environment } from '../../environments/environment';
import { FormulaEngineConfig } from '@hcworkspace/ecui/shared/formula-engine/data-access';

export const formulaEngineConfig: FormulaEngineConfig = {
  formulaEngineURI: environment.formulaEngineURI,
};
