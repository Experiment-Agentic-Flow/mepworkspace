import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import { StateService as StateServiceOld } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { ContentProviderFactory, ContentProviderFactoryOld } from '../services/factories/content-provider.factory';

import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CtuiAssembliesStateServiceOld extends StateServiceOld {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  supportedRegionIndustries: RegionIndustries[];
  constructor(
    private contentProviderFactory: ContentProviderFactoryOld,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFlagsFacade: FeatureFlagsFacade
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => false));
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
    this.supportedRegionIndustries = environment.regionsIndustries
  }
}

@Injectable({ providedIn: 'root' })
export class CtuiAssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  assemblyItemsEnhancements$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFlagsFacade: FeatureFlagsFacade
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => false));
    this.assemblyItemsEnhancements$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => data.CT_AssemblyItemsEnhancements ?? false));
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
  }
}
