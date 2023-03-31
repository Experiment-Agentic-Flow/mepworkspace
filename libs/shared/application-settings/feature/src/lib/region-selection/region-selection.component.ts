import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  ApplicationSettings,
  DiscriminatorIndustry,
  RegionRecord,
} from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { TranslocoService } from '@ngneat/transloco';
import * as cloneDeep from 'lodash/cloneDeep';
import { Observable, Subject } from 'rxjs';
import { filter, take } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { scopeName } from '../transloco.scope';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss'],
})
export class RegionSelectionComponent implements OnInit {
  applicationSettingsModel: ApplicationSettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null,
    isEditMode: false,
    selectedIndustries: [],
  };

  mousedownEvent = new Event('mousedown');

  industryRegions = ['UK', 'US', 'CA', 'CH'];
  industries = [];
  isRegionSaved = false;
  //isIndustrySaved = false;
  //isIndustryEnabled = false;
  isSubmitEnabled = false;
  isEditOrReset = false;
  isApplicationSettingsPending$: Observable<boolean> = this.appSettingsFacade.isApplicationSettingsPending$;
  productSKU: string;
  //allowedRegions: string[] = null;
  regions: { region: string; localizedRegion: string }[];
 // unsubscribe$ = new Subject();

  constructor(
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService,
    private location: Location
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

    this.appSettingsStateService.hvacIndustryEnabled$.pipe(take(1)).subscribe((isHvacEnabled) => {
      for (const industry in DiscriminatorIndustry) {
        if (industry !== DiscriminatorIndustry.HVAC || isHvacEnabled) {
          const localized = this.translocoService.translate(`region.${industry.toLowerCase()}`);
          this.industries.push(<any>{ industry: industry, localizedIndustry: localized, checked: false });
        }
      }
    });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((applicationSettings: ApplicationSettings) => {
      const appSettings: ApplicationSettings = cloneDeep(applicationSettings);
      this.applicationSettingsModel.industry = appSettings.industry;
      this.applicationSettingsModel.region = appSettings.region;
      this.applicationSettingsModel.selectedIndustries = appSettings.selectedIndustries || [];

      if (!this.hasSelectedIndustry() && this.applicationSettingsModel.industry) {
        this.applicationSettingsModel.selectedIndustries = [this.applicationSettingsModel.industry];
      }

      this.isRegionSaved = !!appSettings.region;
      //this.isIndustrySaved = !!appSettings.industry;
    });

    this.industries.forEach((industry) => {
      industry.checked = this.applicationSettingsModel.selectedIndustries.includes(industry.industry);
    });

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
      return { region: regionKey, localizedRegion: regionValue };
    });
  }

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onRegionChanged(e) {
    this.isSubmitEnabled = this.canSubmitApplicationSettings();
    // this.isSubmitEnabled = false;
    // this.isIndustryEnabled = false;

    // const selectedRegion = this.applicationSettingsModel.region;
    // if (this.industryRegions.indexOf(selectedRegion) !== -1) {
    //   this.isIndustryEnabled = true;
    //   this.onIndustryChanged(e);
    // } else {
    //   this.applicationSettingsModel.industry = DiscriminatorIndustry.Mechanical;
    //   this.isSubmitEnabled = true;
    // }
  }

  // private onIndustryChanged(e) {
  //   this.isSubmitEnabled = !!this.applicationSettingsModel.industry;
  // }

  onSelectedIndustriesChanged(e, industry) {
    if (e.target.checked) {
      if (!this.applicationSettingsModel.selectedIndustries.includes(industry)) {
        this.applicationSettingsModel.selectedIndustries.push(industry);
      }
    } else {
      this.applicationSettingsModel.selectedIndustries = this.applicationSettingsModel.selectedIndustries.filter(
        (x) => x !== industry
      );
    }

    this.isSubmitEnabled = this.canSubmitApplicationSettings();
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    //put first selected industry as default
    this.applicationSettingsModel.industry = this.applicationSettingsModel.selectedIndustries[0];

    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  goToHome() {
    this.location.back();
  }

  ngOnDestroy(): void {
   // this.unsubscribe$.next();
  }

  private hasSelectedIndustry(): boolean {
    return this.applicationSettingsModel.selectedIndustries.length > 0;
  }

  private canSubmitApplicationSettings(): boolean {
    return this.applicationSettingsModel.region && this.hasSelectedIndustry();
  }
}
