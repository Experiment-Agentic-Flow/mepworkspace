import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsFeatureStateService extends StateService {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
  ) {
    super();
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
  }
}
