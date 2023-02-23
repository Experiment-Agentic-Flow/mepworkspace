import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedAnnotationsDataAccessStateService extends StateService {
  userId$: Observable<string>;
  userName$: Observable<string>;
  enableDetachedWindows$: Observable<boolean>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private notifyDetachedWindowService: NotifyDetachedWindowService
  ) {
    super();
    
    const environmentFeatures = environment.features;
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
