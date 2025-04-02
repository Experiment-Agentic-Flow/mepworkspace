import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { Observable } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableTrimbleConnectProjects$: Observable<boolean>;
  documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;

  constructor(
    private livecountConnectLicenseService: LivecountConnectLicenseService
  ) {
    super();
    this.enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  }

  updateEstimateItemsScale(_drawingId: string, _scaleMultiplierRatio: number) {
    // updateEstimateItemsScale is not implemented in LiveCount;
    // Accubid/CM will be notified of changes as a result of annotations being saved
  }
}
