import { Location } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  ApplicationSettings,
  DiscriminatorIndustry,
  RegionRecord,
} from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import * as cloneDeep from 'lodash/cloneDeep';
import { Observable, Subject } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';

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
  regions: { region: string; localisedRegion: string }[] = [];
  unsubscribe$ = new Subject();
  private isHvacEnabled: boolean;
  private translationScope: ProviderScope | undefined;

  constructor(
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService,
    private location: Location,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  ngOnInit() {
    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.applicationSettingsModel.tenant = customer.accountId;
      }
    });

    this.appSettingsStateService.hvacIndustryEnabled$.pipe(take(1)).subscribe((isHvacEnabled) => {
      this.isHvacEnabled = isHvacEnabled;
      this.initIndustries();
    });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((applicationSettings: ApplicationSettings) => {
      const appSettings = cloneDeep(applicationSettings);
      this.applicationSettingsModel.industry = appSettings.industry;
      this.applicationSettingsModel.region = appSettings.region;
      this.applicationSettingsModel.selectedIndustries = appSettings.selectedIndustries || [];
      this.isRegionSaved = !!appSettings.region;
      this.isIndustrySaved = !!appSettings.industry;
    });

    if (
      (!this.applicationSettingsModel.selectedIndustries ||
        this.applicationSettingsModel.selectedIndustries.length < 1) &&
      this.applicationSettingsModel.industry
    ) {
      this.applicationSettingsModel.selectedIndustries = [this.applicationSettingsModel.industry];
    }

    this.industries.forEach((industry) => {
      industry.checked = this.applicationSettingsModel.selectedIndustries.includes(industry.industry);
    });

    this.initRegions();
  }

  initRegions() {
    const regionKeys = ['UK', 'US', 'CA', 'CH'];

    regionKeys.map((region) => {
      return this.translocoService.selectTranslate(`${region}`, {}, this.translationScope).pipe(
        map((localizedTranslation) => ({ region: region, localisedRegion: localizedTranslation } as { region: string; localisedRegion: string })),
        take(1),
      ).subscribe((translationMap) => {
        this.regions.push(translationMap);
      })
    })
  }

  initIndustries() {
    for (const industry in DiscriminatorIndustry) {
      if (industry !== DiscriminatorIndustry.HVAC || this.isHvacEnabled) {
        this.translocoService.selectTranslate(`${industry.toLowerCase()}`, {}, this.translationScope).pipe(
          map((localizedTranslation) => ({ industry: industry, localisedIndustry: localizedTranslation, checked: false })),
          take(1),
        ).subscribe((translationMap) => {
          this.industries.push(translationMap);
        }); 
      }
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

    this.isSubmitEnabled = this.applicationSettingsModel.selectedIndustries.length > 0;
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  goToHome() {
    this.location.back();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
