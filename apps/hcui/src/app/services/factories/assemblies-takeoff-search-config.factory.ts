import { Injectable, OnDestroy } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest, forkJoin } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { WorkbenchAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';

@Injectable({ providedIn: 'root' })
export class AssembliesTakeoffSearchConfigFactory implements OnDestroy {
  readonly unsubscribe$ = new Subject();

  assembliesContentSearchProvidersConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
    private assembliesHelper: AssembliesHelper
  ) {}

  getSearchConfigs() {
    this.assembliesContentSearchProvidersConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.license$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureDevWorkbenchDrilldowns$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      switchMap(
        ([customerRegion, isCraftTableAssembliesEnabled, license, selectedEstimate, isWorkbenchDrilldownEnabled]) => {
          const configs: Observable<ContentSearchProviderConfig>[] = [
            this.topazAssembliesSearchConfigFactory.getSearchConfig().pipe(map((config) => config)),
          ];
          configs.push(
            ...this.getAssembliesContentSearchProviderConfigs(
              customerRegion,
              isCraftTableAssembliesEnabled,
              license.features,
              selectedEstimate.industry,
              isWorkbenchDrilldownEnabled
            )
          );

          return forkJoin(configs);
        }
      )
    );
    return this.assembliesContentSearchProvidersConfigs$;
  }

  private getAssembliesContentSearchProviderConfigs(
    customerRegion: string,
    isCraftTableAssembliesEnabled: boolean,
    licenseFeatures: string[],
    estimateIndustry: DiscriminatorIndustry,
    isWorkbenchDrilldownEnabled: boolean
  ): Observable<ContentSearchProviderConfig>[] {
    const contentSearchProviderConfigs: Observable<ContentSearchProviderConfig>[] = [];
    const regionsIndustriesConfig = env.environment.workbenchRegionsIndustriesConfig.regionsIndustries;

    if (
      isCraftTableAssembliesEnabled &&
      licenseFeatures.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
      this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(regionsIndustriesConfig, customerRegion, [
        estimateIndustry,
      ])
    ) {
      if (estimateIndustry === DiscriminatorIndustry.Electrical) {
        contentSearchProviderConfigs.push(
          this.workbenchAssembliesSearchConfigFactory.getSearchConfig(
            WorkbenchAssembliesProvider.Electrical,
            isWorkbenchDrilldownEnabled
          )
        );
      } else {
        contentSearchProviderConfigs.push(
          this.workbenchAssembliesSearchConfigFactory.getSearchConfig(
            WorkbenchAssembliesProvider.Mechanical,
            isWorkbenchDrilldownEnabled
          )
        );
      }
    }
    return contentSearchProviderConfigs;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
