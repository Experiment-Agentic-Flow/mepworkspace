
import { combineLatest } from 'rxjs';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { map } from 'rxjs/operators';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { TakeoffPartView, PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  showCountLengthColumn$: Observable<boolean>;
  customItem$: Observable<TakeoffPartView>;

  constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private picklistFacade: PicklistsFacade
  ) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.customItem$ = this.picklistFacade.customItem$;
    this.showCountLengthColumn$ = combineLatest([
      this.drawingsFacade.allDrawings$,
      this.licenseFacade.featureCountLength$
    ]).pipe(
      map(([allDrawings, isCountLengthEnabled]) => {
        return isCountLengthEnabled
          ? allDrawings.some(drawing => drawing.isDigitalDrawing)
          : false;
      })
    );
  }
}
