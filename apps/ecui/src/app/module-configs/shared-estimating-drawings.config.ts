import { of } from 'rxjs';
import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/tokens';

export const sharedEstimatingDrawingsConfig: SharedEstimatingDrawingsConfig = {
  isNoDrawingRequired$: of(true),
  documentManagerRouteLink: undefined,
  enableTrimbleConnectProjects$: of(false),
};
