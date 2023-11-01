import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TakeoffHvacFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffHvacFeatureStateService extends TakeoffHvacFeatureStateServiceInterface {
  hvacContentProviders$: Observable<ContentProvider[]>;
  featureHvacDynamicForms$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_Hvac_Dynamic_Forms));

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
  ) {
    super();
    this.hvacContentProviders$ = this.contentProviderFactory.hvacContentProviders$;
  }

}
