import { Injectable } from '@angular/core';
import { Assembly, Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TopazComponentContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ItemLibraryContentProvider,
  ItemLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '@hcworkspace/shared/estimating/content/favorites/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  assemblyProviders$: Observable<ContentProvider<Assembly>[]>;
  componentProviders$: Observable<ContentProvider<Component>[]>;
  isUkLicense$: Observable<boolean>;

  constructor(
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory,
    private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
    private topazComponentContentProvider: TopazComponentContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private featureFlagsApi: FeatureFlagsApi,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    super();
    this.assemblyProviders$ = of([
      this.trimbleLibraryAssembliesContentProvider,
      this.workbenchAssembliesContentProvider,
    ]);
    this.componentProviders$ = of([this.topazComponentContentProvider, this.itemLibraryProvider]);
    this.applicationSettings$ = this.applicationSettingsApi.applicationSettings$;
    this.isUkLicense$ = this.featureFlagsApi.isUkLicenseFlag$;
  }

  getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return this.featureFlagsApi.isUkLicenseFlag$.pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const region = this.applicationSettingsApi.region();

        const factory = this.trimbleLibrarySearchConfigFactory;

        if (isUKLicense) {
          configs.push(
            ...[
              factory.getSearchConfig(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, region),
              this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.UK),
            ]
          );
        } else {
          configs.push(
            ...[
              factory.getSearchConfig(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, region),
              this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.NA),
            ]
          );
        }

        configs.push(this.workbenchAssembliesSearchConfigFactory.getSearchConfig());
        configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(region));
        return forkJoin(configs);
      })
    );
  }
}
