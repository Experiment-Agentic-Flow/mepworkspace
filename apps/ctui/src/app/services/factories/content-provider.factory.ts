import { Injectable } from '@angular/core';
import {
  DiscoveryNAContentProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider
} from '@hcworkspace/ctui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade as AssembliesFacadeOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactoryOld {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private featureFlagsFacade: FeatureFlagsFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private discoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private assembliesFacade: AssembliesFacadeOld,
  ) {
    this.contentProviders$ = combineLatest([
      this.featureFlagsFacade.isUkLicenseFlag$,
      this.appSettingsFacade.selectedIndustries$,
      this.assembliesFacade.selectedRootFolderName$,
    ]).pipe(
      take(1),
      map(
        ([isUKLicense, industries, selectedRootFolderName]: [
          boolean,
          DiscriminatorIndustry[],
          DiscriminatorIndustry
        ]) => {
          const contentProviders: ContentProvider[] = [];
          if (isUKLicense) {
            switch (this.provideSelectedIndustry(industries, selectedRootFolderName)) {
              case DiscriminatorIndustry.Electrical: {
                contentProviders.push(this.discoveryUKElectricalProvider);
                break;
              }
              case DiscriminatorIndustry.Mechanical: {
                contentProviders.push(this.discoveryUKMechanicalProvider);
                break;
              }
            }
          } else {
            switch (this.provideSelectedIndustry(industries, selectedRootFolderName)) {
              case DiscriminatorIndustry.Electrical: {
                contentProviders.push(this.discoveryNAElectricalProvider);
                break;
              }
              case DiscriminatorIndustry.Mechanical: {
                contentProviders.push(this.discoveryNAMechanicalProvider);
                break;
              }
            }
          }
          return contentProviders;
        }
      )
    );
  }

  private provideSelectedIndustry(
    selectedIndustries: DiscriminatorIndustry[],
    selectedRootFolderName: DiscriminatorIndustry
  ): DiscriminatorIndustry {
    return selectedIndustries.some((industry) => industry === selectedRootFolderName) ? selectedRootFolderName : null;
  }
}

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private discoveryNAProvider: DiscoveryNAContentProvider,
    private discoveryUKProvider: DiscoveryUKContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private featureFlagsFacade: FeatureFlagsFacade,
  ) {
    this.contentProviders$ = combineLatest([this.featureFlagsFacade.isUkLicenseFlag$, this.featureFlagsFacade.featureFlagData$]).pipe(
      take(1),
      map(([isUKLicense, data]) => {
        const isTrimbleCreatorReplacementEnabled = data.CT_TrimbleCreatorReplacement ?? false;
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          contentProviders.push(this.discoveryUKProvider);
        } else {
          contentProviders.push(this.discoveryNAProvider);
        }
        if (isTrimbleCreatorReplacementEnabled) {
          contentProviders.push(this.itemLibraryProvider);
        }
        return contentProviders;
      })
    );
  }
}