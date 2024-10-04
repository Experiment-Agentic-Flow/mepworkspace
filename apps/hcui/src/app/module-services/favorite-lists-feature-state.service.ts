import { Injectable } from '@angular/core';
import { Assembly, Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  TopazComponentContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ItemLibraryContentProvider,
  ItemLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  assemblyProviders$: Observable<ContentProvider<Assembly>[]>;
  componentProviders$: Observable<ContentProvider<Component>[]>;
  isUkLicense$: Observable<boolean>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory,
    private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
    private topazComponentContentProvider: TopazComponentContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private assembliesContentProvider: AssembliesContentProvider,
    private workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();
    this.assemblyProviders$ = of([this.assembliesContentProvider, this.workbenchAssembliesContentProvider]);
    this.componentProviders$ = of([this.topazComponentContentProvider, this.itemLibraryProvider]);
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.isUkLicense$ = this.featureFlagsApi.isUkLicenseFlag$;
  }

  getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.licenseFacade.license$.pipe(map((license) => license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1)),
      this.applicationSettingsFacade.applicationSettings$,
      this.featureFlagsApi.featureTopazUserPricing$,
    ]).pipe(
      switchMap(([isUKLicense, isWorkbenchAssembliesEnabled, settings, featureTopazUserPricing]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];

        const factory = featureTopazUserPricing
          ? this.trimbleLibrarySearchConfigFactory
          : this.topazComponentSearchConfigFactory;

        if (isUKLicense) {
          configs.push(
            ...[
              factory.getSearchConfig(TopazComponentProvider.UK, LaborUnits.TrimbleLabor),
              this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.UK),
            ]
          );
        } else {
          configs.push(
            ...[
              factory.getSearchConfig(TopazComponentProvider.NA, LaborUnits.TrimbleLabor),
              this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.NA),
            ]
          );
        }

        if (isWorkbenchAssembliesEnabled) {
          const region = environment.workbenchRegionsIndustries.find((region) => region.region === settings.region);

          if (region != null) {
            configs.push(this.workbenchAssembliesSearchConfigFactory.getSearchConfig());
          }
        }

        configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig());

        return forkJoin(configs);
      })
    );
  }
}
