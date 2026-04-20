import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { forkJoin, Observable, Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  assemblyLibrarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesApi: TopazAssembliesApi,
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
