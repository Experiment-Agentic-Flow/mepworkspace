import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isLicenseLoaded$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isFlagsLoaded$: Observable<boolean>;
  laborUnits$: Observable<LaborUnits>;
  annotationGroups$: Observable<AnnotationGroup[]>;

  constructor(
    licenseFacade: LicenseFacade,
    estimateFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    this.isUkLicense$ = featureFlagsApi.isUkLicenseFlag$;
    this.isEUContent$ = featureFlagsApi.isEUContent$;
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
    this.isLicenseLoaded$ = licenseFacade.loaded$;
    this.featureFlagData$ = featureFlagsApi.featureFlagData$;
    this.isFlagsLoaded$ = featureFlagsApi.flagsLoaded$;
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
    this.laborUnits$ = estimateFacade.selectedEstimate$.pipe(
      map((selectedEstimate) =>
        !selectedEstimate?.laborUnits || selectedEstimate.laborUnits == LaborUnits.UKLabour
          ? LaborUnits.TrimbleLabor
          : selectedEstimate.laborUnits
      )
    );
  }
}
