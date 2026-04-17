import { Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, forkJoin, Observable, Subject } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  assemblyLibrarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesApi: TopazAssembliesApi,
    private estimatesApi: EstimatesApi,
    private appSettingsApi: ApplicationSettingsApi,
    private workbenchAssembliesApi: WorkbenchAssembliesApi,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.assemblyLibrarySearchProviderConfigs$ = this.getAssemblyLibrarySearchConfigs();
  }

  getAssemblyLibrarySearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return this.featureFlagsApi.isUkLicenseFlag$.pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];

        if (isUKLicense) {
          configs.push(...[this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.UK)]);
        } else {
          configs.push(...[this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.NA)]);
        }

        configs.push(this.workbenchAssembliesApi.getSearchConfig());
        return forkJoin(configs);
      })
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
