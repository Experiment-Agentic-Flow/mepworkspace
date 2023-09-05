import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsFeatureStateService extends StateService {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  measureReadOnly$: Observable<boolean>;
  activeTakeoff$: Observable<ActiveTakeoff>;
  selectedSize$: Observable<string>;
  contentSize$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private customItemsTakeofFacade: CustomItemsTakeoffFacade
  ) {
    super();
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
    this.measureReadOnly$ = this.coreTakeoffFacade.measureReadOnly$;
    this.activeTakeoff$ = this.coreTakeoffFacade.activeTakeoff$;
    this.selectedSize$ = this.libraryTakeoffFacade.selectedSize$;
    this.contentSize$ = this.customItemsTakeofFacade.contentSize$;
  }
}
