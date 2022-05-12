import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable } from 'rxjs';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access'
import { environment } from '../../environments/environment';
import { distinctUntilChanged, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class GraphicalTakeoffDataAccessStateService {

  userId$: Observable<string>;
  userName$: Observable<string>;
  enableDetachedWindows$: Observable<boolean>;

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade, private notifyDetachedWindowService: NotifyDetachedWindowService,  private licenseFacade: LicenseFacade,) {
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.enableDetachedWindows$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DetachedWindows || environmentFeatures.detachedWindows));
  }

  notifyDetachedWindows() {
    this.enableDetachedWindows$.pipe(distinctUntilChanged()).subscribe(enableDetachedWindow => {
      if (enableDetachedWindow) {
        this.notifyDetachedWindowService.notifyDetachedWindows();
      }
    });
  }
}
