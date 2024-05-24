import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';


/**
 * `AssembliesApiService`
 * Implements the AssembliesApi interface that provides access to Assemblies related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the AssembliesApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class AssembliesApiService implements AssembliesApi {

  featureDevTrimbleCreatorReplacement$: Observable<boolean>;
  featureDevAssemblyItemsEnhancements$: Observable<boolean>;

  constructor(private licenceFacade: LicenseFacade) {
    this.featureDevTrimbleCreatorReplacement$ = this.licenceFacade.featureDevTrimbleCreatorReplacement$;
    this.featureDevAssemblyItemsEnhancements$ = this.licenceFacade.featureDevAssemblyItemsEnhancements$;
  }
}
