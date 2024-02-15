import { Injectable } from '@angular/core';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade as AssembliesFacadeOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { ListCategories } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactoryOld {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private discoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private assembliesFacade: AssembliesFacadeOld,
  ) {
    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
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
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private discoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private assembliesFacade: AssembliesFacade,
  ) {
    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.appSettingsFacade.selectedIndustries$,
      this.assembliesFacade.selectedCategories$,
    ]).pipe(
      take(1),
      map(
        ([isUKLicense, industries, selectedCategories]: [
          boolean,
          DiscriminatorIndustry[],
          ListCategories
        ]) => {
          const contentProviders: ContentProvider[] = [];
          if (isUKLicense) {
            switch (this.provideSelectedIndustry(industries, selectedCategories.industry)) {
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
            switch (this.provideSelectedIndustry(industries, selectedCategories.industry)) {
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