import { Injectable, OnDestroy } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibraryContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AssembliesTakeoffSearchConfigFactory implements OnDestroy {
  readonly unsubscribe$ = new Subject();

  assembliesContentSearchProvidersConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private assemblyLibraryProvider: AssemblyLibraryContentProvider,
    private assembliesHelper: AssembliesHelper
  ) { }

  getSearchConfigs() {
    this.assembliesContentSearchProvidersConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.license$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.topazAssembliesSearchConfigFactory.getSearchConfig().pipe(map((config) => config))
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([customerRegion, isCraftTableAssembliesEnabled, license, selectedEstimate, topazAssembliesConfig]) => {
        return this.getAssembliesContentSearchProviderConfigs(
          customerRegion,
          isCraftTableAssembliesEnabled,
          license.features,
          selectedEstimate.industry,
          topazAssembliesConfig
        );
      })
    );
    return this.assembliesContentSearchProvidersConfigs$;
  }

  private getAssembliesContentSearchProviderConfigs(
    customerRegion: string,
    isCraftTableAssembliesEnabled: boolean,
    licenseFeatures: string[],
    estimateIndustry: DiscriminatorIndustry,
    topazAssembliesConfig: ContentSearchProviderConfig,
  ) {
    const contentSearchProviderConfigs: ContentSearchProviderConfig[] = [];
    const regionsIndustriesConfig = env.environment.workbenchRegionsIndustriesConfig.regionsIndustries;

    contentSearchProviderConfigs.push(topazAssembliesConfig);

    if (
      isCraftTableAssembliesEnabled &&
      licenseFeatures.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
      this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(regionsIndustriesConfig, customerRegion, [
        estimateIndustry,
      ])
    ) {
      contentSearchProviderConfigs.push(this.assemblyLibraryProvider.contentSearchConfig);
    }
    return contentSearchProviderConfigs;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
