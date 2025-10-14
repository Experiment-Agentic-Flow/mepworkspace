import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/tokens';
import { of } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';

export const sharedEstimatingDrawingsConfigFactory = (
  livecountConnectLicenseService: LivecountConnectLicenseService
): SharedEstimatingDrawingsConfig => ({
  isNoDrawingRequired$: of(false),
  documentManagerRouteLink: `/${ROUTE_PATHS.ATTACHMENTS}`,
  enableTrimbleConnectProjects$: livecountConnectLicenseService.enableTrimbleConnectProjects$,
});
