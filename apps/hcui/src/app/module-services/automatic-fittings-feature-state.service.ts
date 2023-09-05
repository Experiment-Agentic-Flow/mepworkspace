import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsFeatureStateService extends StateService {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  measureReadOnly$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private coreTakeoffFacade: CoreTakeoffFacade) {
    super();
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
    this.measureReadOnly$ = this.coreTakeoffFacade.measureReadOnly$;
  }
}
