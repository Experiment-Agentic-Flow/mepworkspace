import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsFeatureStateService extends StateService {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  measureReadOnly$: Observable<boolean>;
  activeTakeoff$: Observable<ActiveTakeoff>;
  selectedSize$: Observable<string>;
  contentSize$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
  ) {
    super();
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
  }
}
