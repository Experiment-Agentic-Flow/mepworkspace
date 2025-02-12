import { Injectable } from '@angular/core';
import { DiscriminatorIndustry, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, forkJoin, Observable, Subject } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesTakeoffSearchConfigFactoryService {
    readonly unsubscribe$ = new Subject<void>();

  assembliesContentSearchProvidersConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesApi: TopazAssembliesApi,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
  ) {}

  getSearchConfigs() {
    this.assembliesContentSearchProvidersConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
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
    return this.assembliesContentSearchProvidersConfigs$;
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

    contentSearchProviderConfigs.push(this.workbenchAssembliesSearchConfigFactory.getSearchConfig());
    
    return contentSearchProviderConfigs;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
