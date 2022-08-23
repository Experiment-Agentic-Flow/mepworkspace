import { SymbolPointsConfig } from '@hcworkspace/shared/symbol-points/data-access';
import { environment } from '../../environments/environment';

export const symbolPointsConfig: SymbolPointsConfig = {
  symbolPointsURI: environment.symbolPointsURI,
};
