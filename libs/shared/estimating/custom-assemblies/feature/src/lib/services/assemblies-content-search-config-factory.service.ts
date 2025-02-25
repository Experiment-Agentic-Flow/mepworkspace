import { Injectable } from '@angular/core';
import { DiscriminatorIndustry, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest, forkJoin, Observable, Subject } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  designationsSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  assemblyLibrarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  
  constructor(
    private topazAssembliesApi: TopazAssembliesApi,
    private estimatesApi: EstimatesApi,
    private appSettingsApi: ApplicationSettingsApi,
    private workbenchAssembliesApi: WorkbenchAssembliesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    this.designationsSearchProviderConfigs$ = this.getDesignationsSearchConfigs();
    this.assemblyLibrarySearchProviderConfigs$ = this.getAssemblyLibrarySearchConfigs();

  }

  getDesignationsSearchConfigs() {
    return combineLatest([
      this.appSettingsApi.applicationSettings$.pipe(map((x) => x.region)),
      this.estimatesApi.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      switchMap(
        ([
          customerRegion,
          selectedEstimate,
        ]) => {
          return forkJoin(
            this.getAssembliesContentSearchProviderConfigs(
              customerRegion,
              selectedEstimate.industry,
            )
          );
        }
      )
    );
  }

  private getAssembliesContentSearchProviderConfigs(
    customerRegion: string,
    estimateIndustry: DiscriminatorIndustry,
  ): Observable<ContentSearchProviderConfig>[] {
    const contentSearchProviderConfigs: Observable<ContentSearchProviderConfig>[] = [];
    if (
      (customerRegion === Discriminator.US || customerRegion === Discriminator.CA) &&
      estimateIndustry === DiscriminatorIndustry.Electrical
    ) {
      contentSearchProviderConfigs.push(
        this.topazAssembliesApi
          .getSearchConfig(TopazAssembliesProvider.ElectricalNA)
          .pipe(map((config) => config))
      );
    }

    if (customerRegion === Discriminator.UK) {
      if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesApi
            .getSearchConfig(TopazAssembliesProvider.MechanicalUK)
            .pipe(map((config) => config))
        );
      } else if (estimateIndustry === DiscriminatorIndustry.Electrical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesApi
            .getSearchConfig(TopazAssembliesProvider.ElectricalUK)
            .pipe(map((config) => config))
        );
      }
    }

    contentSearchProviderConfigs.push(this.workbenchAssembliesApi.getSearchConfig());
    
    return contentSearchProviderConfigs;
  }

  getAssemblyLibrarySearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return this.featureFlagsApi.isUkLicenseFlag$.
      pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const region = this.applicationSettingsApi.region();


        if (isUKLicense) {
          configs.push(
            ...[
              this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.UK),
            ]
          );
        } else {
          configs.push(
            ...[
              this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.NA),
            ]
          );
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