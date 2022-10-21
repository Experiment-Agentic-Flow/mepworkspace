import { SymbolPointsConfig } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { environment } from '../../environments/environment';

export const symbolPointsConfig: SymbolPointsConfig = {
  symbolPointsURI: environment.symbolPointsURI,
};
