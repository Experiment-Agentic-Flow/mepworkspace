import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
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
    this.enableDetachedWindows$ = of(false);
  }

  notifyActiveAnnotationsUpdated() {
    this.notifyDetachedWindowService.notifyActiveAnnotationsUpdated();
  }
}
