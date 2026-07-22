import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/tokens';
import { of } from 'rxjs';

export const sharedEstimatingDrawingsConfig: SharedEstimatingDrawingsConfig = {
  isNoDrawingRequired$: of(true),
  documentManagerRouteLink: '/attachments',
  enableTrimbleConnectProjects$: of(true),
};
