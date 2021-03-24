import { map, filter } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentProvider, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import {
  AssembliesContentProvider,
  BuildingDataContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
  TopazUsElectricalContentProvider,
  TopazCaElectricalContentProvider,
  ItemLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private buildingDataProvider: BuildingDataContentProvider,
    private luckinsProvider: LuckinsContentProvider,
    private luckinsIghProvider: LuckinsIghContentProvider,
    private topazUsElectricalProvider: TopazUsElectricalContentProvider,
    private topazCaElectricalProvider: TopazCaElectricalContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private assembliesProvider: AssembliesContentProvider
  ) {

    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.appSettingsFacade.companySettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureAssemblies$,
    ]).pipe(
      map(([isUKLicense, isCHLicense, selectedEstimate, region, isAssembliesEnabled]) => {
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          contentProviders.push(this.luckinsProvider);
        } else if (isCHLicense) {
          contentProviders.push(this.luckinsIghProvider);
        } else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
          if (region === Discriminator.CA) {
            contentProviders.push(this.topazCaElectricalProvider);
          } else if (region === Discriminator.US) {
            contentProviders.push(this.topazUsElectricalProvider);
          }
        } else {
          contentProviders.push(this.buildingDataProvider);
        }
  
        if (isAssembliesEnabled && selectedEstimate.industry === DiscriminatorIndustry.Electrical && !(isUKLicense || isCHLicense)) {
          contentProviders.push(this.assembliesProvider);
        }
        contentProviders.push(this.itemLibraryProvider);
        return contentProviders;
      })
    );
  }
}
