import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchConfigFactory as ItemLibrarySearchConfigFactoryOld } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private itemLibrarySearchConfigFactoryOld: ItemLibrarySearchConfigFactoryOld,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesFacade.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => ({ industry: estimate.industry, laborUnits: estimate.laborUnits }))
      ),
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureItemLibraryNew$,
    ]).pipe(
      switchMap(([{ industry, laborUnits }, isUKLicense, isItemLibraryNewEnabled]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        if (isUKLicense) {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.ElectricalUK,
                LaborUnits.TrimbleLabor
              )
            );
          }
          if (industry === DiscriminatorIndustry.Mechanical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.MechanicalUK,
                LaborUnits.TrimbleLabor
              )
            );
          }
        } else {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA, laborUnits)
            );
          } else {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA, laborUnits)
            );
          }
        }

        if (isItemLibraryNewEnabled) {
          configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig());
        } else {
          configs.push(this.itemLibrarySearchConfigFactoryOld.getSearchConfig(isUKLicense, industry));
        }

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
