import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/hcui/mcaa/feature';

@Injectable({ providedIn: 'root' })
export class McaaFeatureStateService extends StateService {
    featureFlagData$: Observable<FeatureToggleData>;
    featureProjects$: Observable<boolean>;

    constructor(private licenseFacade: LicenseFacade) {
        super();
        this.featureFlagData$ = this.licenseFacade.featureFlagData$;
        this.featureProjects$ = this.licenseFacade.featureProjects$;
    }
}
