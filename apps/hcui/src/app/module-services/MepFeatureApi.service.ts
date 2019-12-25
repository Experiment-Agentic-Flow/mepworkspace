import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { LicenseFacade, AuthFacade } from "@hcworkspace/persist";
import { MepFeatureApi, FeatureToggleData } from "@hcworkspace/mepfeature";

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  

featureFlagsAcquired$: Observable<boolean>;
sessionAcquired$: Observable<boolean>; 
licenseCheckedOut$: Observable<boolean>; 
featureFlagData$: Observable<FeatureToggleData>;

  constructor(private licenseFacade: LicenseFacade, authFacade: AuthFacade) {
    super();
    
    this.featureFlagsAcquired$ = licenseFacade.featureFlagsAcquired$;
    this.sessionAcquired$ = authFacade.sessionAcquired$;
  }

  fetchFeatureFlags(){
    this.licenseFacade.fetchFeatureFlags();
  }
   
}