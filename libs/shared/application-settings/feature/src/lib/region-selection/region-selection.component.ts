import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, DiscriminatorIndustry, RegionRecord } from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';

import { StateService } from '../application-services/state.service';
import { scopeName } from '../transloco.scope';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit, OnDestroy {
  applicationSettingsModel: ApplicationSettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null,
    isEditMode: false,
  };

  mousedownEvent = new Event('mousedown');

  industryRegions = ['UK', 'US', 'CA', 'CH'];
  industries = [];
  isRegionSaved = false;
  isIndustrySaved = false;
  isIndustryEnabled = false;
  isSubmitEnabled = false;
  isEditOrReset = false;
  isApplicationSettingsPending$: Observable<boolean>;
  productSKU: string;
  allowedRegions: string[] = null;
  //skuRegionMappings: Product[] = [];
  userHome: string;
  regions: { region: string; localisedRegion: string; }[];
  translationsLoaded$: any;
  private readonly unsubscribe = new Subject();

  constructor(
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {

    this.isEditOrReset = this.router.url === '/companysettings';
    this.isApplicationSettingsPending$ = this.appSettingsFacade.isApplicationSettingsPending$;
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1))
      .subscribe((_) => this.initRegions());
  }

  ngOnInit() {
    this.appSettingsStateService.selectedCustomer$
      .pipe(
        take(1)
      )
      .subscribe((customer: Customer) => {
        if (customer && customer.id) {
          this.applicationSettingsModel.tenant = customer.id;
        }
      });

    this.appSettingsFacade.applicationSettings$
      .pipe(
        take(1)
      )
      .subscribe((applicationSettings: ApplicationSettings) => {
        this.applicationSettingsModel.industry = applicationSettings.industry;
        this.applicationSettingsModel.region = applicationSettings.region;
        this.isRegionSaved = !!applicationSettings.region;
        this.isIndustrySaved = !!applicationSettings.industry;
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

  initRegions() {
    const regionsRecord: RegionRecord = {
      UK: this.translocoService.translate(`${scopeName}.UK`),
      US: this.translocoService.translate(`${scopeName}.US`),
      CA: this.translocoService.translate(`${scopeName}.CA`),
      CH: this.translocoService.translate(`${scopeName}.CH`),
    };

    this.regions = Object.entries(regionsRecord).map(([regionKey, regionValue]) => {
      return { region: regionKey, localisedRegion: regionValue };
    });

    // tslint:disable-next-line: forin
    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`${scopeName}.${industry.toLowerCase()}`);
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised });
    }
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

    const selectedRegion = this.applicationSettingsModel.region;
    if (this.industryRegions.indexOf(selectedRegion) !== -1) {
      this.isIndustryEnabled = true;
      this.onIndustryChanged(e);
    } else {
      this.applicationSettingsModel.industry = DiscriminatorIndustry.Mechanical;
      this.isSubmitEnabled = true;
    }
  }

  onIndustryChanged(e) {
    this.isSubmitEnabled = !!this.applicationSettingsModel.industry;
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  // goToHome() {
  //   this.router.navigate([this.userHome]);
  // }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
