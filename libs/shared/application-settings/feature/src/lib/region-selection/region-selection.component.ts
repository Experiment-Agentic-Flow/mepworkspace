import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';

import {
    ApplicationSettingsConfig,
    ApplicationSettingsConfigService,
    ApplicationSettingsFacade
} from '@hcworkspace/shared/application-settings/data-access';
import {
    ApplicationSettings,
    DiscriminatorIndustry,
    RegionRecord
} from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/mep-license/model';

import { StateService } from '../application-services/state.service';
import { scopeName } from '../transloco.scope';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss'],
})
export class RegionSelectionComponent implements OnInit {
  applicationSettingsModel: ApplicationSettings = <any>{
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
  isApplicationSettingsPending$: Observable<boolean> = this.appSettingsFacade.isApplicationSettingsPending$;
  productSKU: string;
  allowedRegions: string[] = null;
  regions: { region: string; localisedRegion: string }[];
  improveIndustrySelectionEnabled: boolean;
  unsubscribe = new Subject();

  constructor(
    @Inject(ApplicationSettingsConfigService) private settingsConfig: ApplicationSettingsConfig,
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';

    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe((_) => this.initRegions());
  }

  ngOnInit() {
    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.applicationSettingsModel.tenant = customer.accountId;
      }
    });

    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised });
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised, checked: false });
    }

    this.appSettingsStateService.improveIndustrySelectionEnabled$.pipe(takeUntil(this.unsubscribe))
      .subscribe(isEnabled => {
        this.improveIndustrySelectionEnabled = isEnabled;
      });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((applicationSettings: ApplicationSettings) => {
      this.applicationSettingsModel.industry = applicationSettings.industry;
      this.applicationSettingsModel.region = applicationSettings.region;
      this.applicationSettingsModel.selectedIndustries = applicationSettings.selectedIndustries;
      this.isRegionSaved = !!applicationSettings.region;
      this.isIndustrySaved = !!applicationSettings.industry;
    });

    if (!this.applicationSettingsModel.selectedIndustries || this.applicationSettingsModel.selectedIndustries.length < 1){
      this.applicationSettingsModel.selectedIndustries = [this.applicationSettingsModel.industry];
    }

    this.industries.forEach((industry) => {
      industry.checked = this.applicationSettingsModel.selectedIndustries?.includes(industry.industry);
    })

    const isTranslationsLoaded = this.verifyTranslationsLoaded();
    if (this.regions === undefined && isTranslationsLoaded) {
      this.initRegions();
    }
  }

  verifyTranslationsLoaded(): boolean {
    const translations = this.translocoService.getTranslation();

    let translationFound = false;

    for (const item of translations.values()) {
      if (item['region.UK'] != null) {
        translationFound = true;
      }
    }
    return translationFound;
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

    const industriesRecord: Record<string, string> = {};
    // eslint-disable-next-line guard-for-in
    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`${scopeName}.${industry.toLowerCase()}`);
      industriesRecord[industry] = localised;
    }

    this.industries = Object.entries(industriesRecord).map(([key, value]) => {
      return { industry: key, localisedIndustry: value };
    });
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

  onSelectedIndustriesChanged(e, industry){   
    if(e.target.checked){
      this.applicationSettingsModel.selectedIndustries.push(industry)
    }else{
      this.applicationSettingsModel.selectedIndustries = 
        this.applicationSettingsModel.selectedIndustries.filter(x => x !== industry);
    }

    this.isSubmitEnabled = this.applicationSettingsModel.selectedIndustries.length > 0;
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  goToHome() {
    this.router.navigate([this.settingsConfig.applicationHome]);
  }

  ngOnDestroy(): void {    
    this.unsubscribe.next();
  }
}
