import { Injectable, OnDestroy } from '@angular/core';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest, forkJoin } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { WorkbenchAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';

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
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade
  ) {}

  getSearchConfigs() {
    this.assembliesContentSearchProvidersConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.assembliesFacade.isRootFoldersLoaded$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureDevWorkbenchDrilldowns$,
      this.licenseFacade.featureDevUkAssemblies$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      switchMap(
        ([
          customerRegion,
          isCraftTableAssembliesEnabled,
          isRootFoldersLoaded,
          selectedEstimate,
          isWorkbenchDrilldownEnabled,
          isUkAssembliesEnabled,
        ]) => {
          return forkJoin(
            this.getAssembliesContentSearchProviderConfigs(
              customerRegion,
              isCraftTableAssembliesEnabled,
              isRootFoldersLoaded,
              selectedEstimate.industry,
              isWorkbenchDrilldownEnabled,
              isUkAssembliesEnabled
            )
          );
        }
      )
    );
    return this.assembliesContentSearchProvidersConfigs$;
  }

  private getAssembliesContentSearchProviderConfigs(
    customerRegion: string,
    isCraftTableAssembliesEnabled: boolean,
    isRootFoldersLoaded: boolean,
    estimateIndustry: DiscriminatorIndustry,
    isWorkbenchDrilldownEnabled: boolean,
    isUkAssembliesEnabled: boolean
  ): Observable<ContentSearchProviderConfig>[] {
    const contentSearchProviderConfigs: Observable<ContentSearchProviderConfig>[] = [];
    const regionsIndustries = env.environment.workbenchRegionsIndustries;

    if (
      (customerRegion === Discriminator.US || customerRegion === Discriminator.CA) &&
      estimateIndustry === DiscriminatorIndustry.Electrical
    ) {
      contentSearchProviderConfigs.push(
        this.topazAssembliesSearchConfigFactory
          .getSearchConfig(TopazAssembliesProvider.ElectricalNA)
          .pipe(map((config) => config))
      );
    }

    if (customerRegion === Discriminator.UK && isUkAssembliesEnabled) {
      if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesSearchConfigFactory
            .getSearchConfig(TopazAssembliesProvider.MechanicalUK)
            .pipe(map((config) => config))
        );
      }
      else if(estimateIndustry === DiscriminatorIndustry.Electrical) {
        contentSearchProviderConfigs.push(
          this.topazAssembliesSearchConfigFactory
            .getSearchConfig(TopazAssembliesProvider.ElectricalUK)
            .pipe(map((config) => config))
        );
      }
    }

    if (
      isCraftTableAssembliesEnabled &&
      isRootFoldersLoaded &&
      this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(regionsIndustries, customerRegion, [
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
