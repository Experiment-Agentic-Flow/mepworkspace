import { GraphicalTakeoffConfig } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { environment } from '../../environments/environment';

export const graphicalTakeoffConfig: GraphicalTakeoffConfig = {
  nodesolverURI: environment.nodesolverURI,
};
