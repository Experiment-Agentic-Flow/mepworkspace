import { combineLatest } from 'rxjs';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map } from 'rxjs/operators';
import { DrawingsFacade } from '@hcworkspace/drawings';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  hasUploadedDrawings$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.hasUploadedDrawings$ = combineLatest([
      this.estimatesFacade.selectedEstimateId$,
      this.drawingsFacade.allDrawings$,
      this.licenseFacade.featureCountLength$
    ]).pipe(
      map(([selectedEstimateId, allDrawings, isCountLengthEnabled]) => {
        return isCountLengthEnabled
          ? allDrawings.some(d => d.estimateId === selectedEstimateId && d.isDigitalDrawing)
          : false;
      })
    );
  }
}
