import { Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { combineLatest, forkJoin, Observable, Subject } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesTakeoffSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  assembliesContentSearchProvidersConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesApi: TopazAssembliesApi,
    private estimatesApi: EstimatesApi,
    private appSettingsApi: ApplicationSettingsApi,
    private workbenchAssembliesApi: WorkbenchAssembliesApi
  ) {
    this.searchProviderConfigs$ = this.getSearchConfigs();
  }

  getSearchConfigs() {
    this.assembliesContentSearchProvidersConfigs$ = combineLatest([
      this.appSettingsApi.applicationSettings$.pipe(map((x) => x.region)),
      this.estimatesApi.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      switchMap(([customerRegion, selectedEstimate]) => {
        return forkJoin(this.getAssembliesContentSearchProviderConfigs(customerRegion, selectedEstimate.industry));
      })
    );
    return this.assembliesContentSearchProvidersConfigs$;
  }

  private getAssembliesContentSearchProviderConfigs(
    customerRegion: string,
    estimateIndustry: Industry
  ): Observable<ContentSearchProviderConfig>[] {
    const contentSearchProviderConfigs: Observable<ContentSearchProviderConfig>[] = [];
    if (
      (customerRegion === Discriminator.US || customerRegion === Discriminator.CA) &&
      estimateIndustry === Industry.Electrical
    ) {
      contentSearchProviderConfigs.push(
        this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.ElectricalNA).pipe(map((config) => config))
      );
    }

    if (customerRegion === Discriminator.UK) {
      if (estimateIndustry === Industry.Mechanical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.MechanicalUK).pipe(map((config) => config))
        );
      } else if (estimateIndustry === Industry.Electrical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesApi.getSearchConfig(TopazAssembliesProvider.ElectricalUK).pipe(map((config) => config))
        );
      }
    }

    contentSearchProviderConfigs.push(this.workbenchAssembliesApi.getSearchConfig());

    return contentSearchProviderConfigs;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
