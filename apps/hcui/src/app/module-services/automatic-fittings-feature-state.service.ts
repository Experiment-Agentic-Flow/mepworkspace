import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { LibraryTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/library/data-access';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsFeatureStateService extends StateService {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  activeTakeoff$: Observable<ActiveTakeoff>;
  selectedSize$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private coreTakeoffFacade: CoreTakeoffFacade, private libraryTakeoffDetailFacade: LibraryTakeoffDetailFacade) {
    super();
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
    this.activeTakeoff$ = this.coreTakeoffFacade.activeTakeoff$;
    this.selectedSize$ = this.libraryTakeoffDetailFacade.selectedSize$;

  }
}
