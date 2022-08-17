import { Injectable } from '@angular/core';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedAnnotationsDataAccessStateService {
  userId$: Observable<string>;
  userName$: Observable<string>;
  enableDetachedWindows$: Observable<boolean>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private notifyDetachedWindowService: NotifyDetachedWindowService
  ) {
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
