import { AutoFittingsConfig } from '@hcworkspace/hcui/automatic-fittings/data-access';
import { environment } from '../../environments/environment';

export const autoFittingsConfig: AutoFittingsConfig = {
  nodeSolverURI: environment.nodesolverURI,
};
