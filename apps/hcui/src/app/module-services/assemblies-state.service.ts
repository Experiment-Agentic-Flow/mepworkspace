import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  assemblyItemsEnhancements$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  constructor(
    private contentProviderFactory: AssembliesContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.assemblyItemsEnhancements$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.CT_AssemblyItemsEnhancements));
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
  }
}
