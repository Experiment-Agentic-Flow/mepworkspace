import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { ApplicationSettings, DiscriminatorIndustry, RegionRecord } from '@hcworkspace/shared/application-settings/model';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { ApplicationSettingsFacade, ApplicationSettingsConfig, ApplicationSettingsConfigService } from '@hcworkspace/shared/application-settings/data-access';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';


@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit, OnDestroy {
  companySettingsModel: ApplicationSettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null,
    isEditMode: false,
  };

  mousedownEvent = new Event('mousedown');

  industryRegions = ['UK', 'US', 'CA', 'CH'];

  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA'),
    CH: this.translocoService.translate('region.CH'),
  };

  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });

  industries = [];
  isRegionSaved = false;
  isIndustrySaved = false;
  isIndustryEnabled = false;
  isSubmitEnabled = false;
  isEditOrReset = false;
  isCompanySettingsPending$: Observable<boolean>;
  productSKU: string;
  allowedRegions: string[] = null;
  isAlive = true;
  //skuRegionMappings: Product[] = [];
  userHome: string;

  constructor(
    @Inject(ApplicationSettingsConfigService) private settingsConfig: ApplicationSettingsConfig,
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.isCompanySettingsPending$ = of(false);
    // this.isCompanySettingsPending$ = this.appSettingsFacade.isCompanySettingsPending$.pipe(
    //   takeWhile(() => this.isAlive)
    // );
  }

  ngOnInit() {
    for (const industry in DiscriminatorIndustry) {
      if (!DiscriminatorIndustry.hasOwnProperty(industry)) {
        continue;
      }

      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised });
    }

    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.id) {
        this.companySettingsModel.tenant = customer.id;
      }
    });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((companySettings: ApplicationSettings) => {
      this.companySettingsModel.industry = companySettings.industry;
      this.companySettingsModel.region = companySettings.region;
      //this.companySettingsModel.estimationSettings = companySettings.estimationSettings;
      this.isRegionSaved = !!companySettings.region;
      this.isIndustrySaved = !!companySettings.industry;
    });

    // this.appSettingsStateService.featureProjects$.pipe(take(1)).subscribe(featureProjects => {
    //   this.userHome = featureProjects ? 'projects' : 'estimates';
    // });

    // this.skuRegionMappings = [...this.settingsConfig.productSkus, ...this.settingsConfig.trialProductSkus];

    // // Filter region options by SKU
    // this.appSettingsStateService.license$.pipe(take(1)).subscribe((license) => {
    //   this.productSKU = license.productSku;
    //   // Restrict region options by product SKU
    //   const regionsMatched = this.skuRegionMappings.find(s => s.sku === this.productSKU)?.regions;
    //   if (regionsMatched) {
    //     this.allowedRegions = regionsMatched;

    //     // If a region is already selected outside of the "allowed" regions, let it appear in the list of options
    //     if (
    //       this.companySettingsModel &&
    //       this.companySettingsModel.region &&
    //       this.allowedRegions.indexOf(this.companySettingsModel.region) < 0
    //     ) {
    //       this.allowedRegions.push(this.companySettingsModel.region);
    //     }

    //     this.regions = Object.entries(this.regionsRecord)
    //       .filter((key) => regionsMatched.indexOf(key[0]) >= 0)
    //       .map(([regionKey, regionValue]) => {
    //         return { region: regionKey, localisedRegion: regionValue };
    //       });
    //   } else {
    //     this.regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    //       return { region: regionKey, localisedRegion: regionValue };
    //     });
    //   }
    // });
  }

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onRegionChanged(e) {
    this.isSubmitEnabled = false;
    this.isIndustryEnabled = false;

    const selectedRegion = this.companySettingsModel.region;
    if (this.industryRegions.indexOf(selectedRegion) !== -1) {
      this.isIndustryEnabled = true;
      this.onIndustryChanged(e);
    } else {
      this.companySettingsModel.industry = DiscriminatorIndustry.Mechanical;
      this.isSubmitEnabled = true;
    }
  }

  onIndustryChanged(e) {
    this.isSubmitEnabled = !!this.companySettingsModel.industry;
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    this.companySettingsModel.isEditMode = this.isEditOrReset;
    //this.appSettingsFacade.buildCompanySettingsByRegion(this.companySettingsModel);
  }

  goToHome() {
    this.router.navigate([this.userHome]);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
