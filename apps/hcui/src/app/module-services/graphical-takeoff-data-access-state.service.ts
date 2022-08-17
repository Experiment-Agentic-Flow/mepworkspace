import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffDataAccessStateService {
  featureDevAutomaticFittings$: Observable<boolean>;
  userId$: Observable<string>;
  userName$: Observable<string>;
  enableDetachedWindows$: Observable<boolean>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private notifyDetachedWindowService: NotifyDetachedWindowService
  ) {
    const environmentFeatures = environment.features;
    this.featureDevAutomaticFittings$ = this.licenseFacade.featureDevAutomaticFittings$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.enableDetachedWindows$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DetachedWindows || environmentFeatures.detachedWindows)
    );
  }

  notifyActiveAnnotationsUpdated() {
    this.notifyDetachedWindowService.notifyActiveAnnotationsUpdated();
  }
}
