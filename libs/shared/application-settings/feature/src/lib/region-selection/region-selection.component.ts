import { Location } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';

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
    estimationSettings: null,
  };

  mousedownEvent = new Event('mousedown');

  industries = [];
  isIndustrySelectionEnabled = true;
  preSelectedIndustries: DiscriminatorIndustry[] = [];
  isRegionSaved = false;
  isSubmitEnabled = false;
  isEditOrReset = false;
  isApplicationSettingsPending$: Observable<boolean> = this.appSettingsFacade.isApplicationSettingsPending$;
  productSKU: string;
  regions: { region: string; localisedRegion: string }[] = [];
  regionKeys: string[] = [];

  private translationScope: ProviderScope | undefined;

  constructor(
    private appSettingsStateService: StateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.regionKeys = this.env.regionKeys;

    const regionAndIndustriesRouteSnapshot = this.activatedRoute.snapshot.data['regionAndIndustries'];
    if (regionAndIndustriesRouteSnapshot) {
      if (regionAndIndustriesRouteSnapshot.isIndustrySelectionEnabled === false) {
        // The industry selection is enabled by default, so disable it if explicitly requested by the app
        this.isIndustrySelectionEnabled = regionAndIndustriesRouteSnapshot.isIndustrySelectionEnabled;
      }

      if (regionAndIndustriesRouteSnapshot.preSelectedIndustries) {
        this.preSelectedIndustries = regionAndIndustriesRouteSnapshot.preSelectedIndustries;
      }
    }
  }

  ngOnInit() {
    this.appSettingsStateService.customer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.applicationSettingsModel.tenant = customer.accountId;
      }
    });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((applicationSettings: ApplicationSettings) => {
      const appSettings: ApplicationSettings = cloneDeep(applicationSettings);
      this.applicationSettingsModel.industry = appSettings.industry;
      this.applicationSettingsModel.region = appSettings.region;
      this.applicationSettingsModel.selectedIndustries = appSettings.selectedIndustries || [];
      this.applicationSettingsModel.estimationSettings = appSettings.estimationSettings;

      if (!this.hasSelectedIndustry() && this.applicationSettingsModel.industry) {
        this.applicationSettingsModel.selectedIndustries = [this.applicationSettingsModel.industry];
      }

      if (!this.hasSelectedIndustry() && this.preSelectedIndustries.length > 0) {
        // If at this point there is no industry selection, fill the selected industries with the preselection
        this.applicationSettingsModel.selectedIndustries = [...this.preSelectedIndustries];
      }

      this.isRegionSaved = Boolean(appSettings.region);
    });

    this.appSettingsStateService.hvacIndustryEnabled$.pipe(take(1)).subscribe((isHvacEnabled) => {
      this.initIndustries(isHvacEnabled);
    });

    this.initRegions();
  }

  initRegions() {
    this.regionKeys.map((region) => {
      return this.translocoService
        .selectTranslate(`${region}`, {}, this.translationScope)
        .pipe(
          map(
            (localizedTranslation) =>
              ({ region: region, localisedRegion: localizedTranslation }) as { region: string; localisedRegion: string }
          ),
          take(1)
        )
        .subscribe((translationMap) => {
          this.regions.push(translationMap);
          this.regions.sort((a, b) => a.localisedRegion.localeCompare(b.localisedRegion));
        });
    });
  }

  initIndustries(isHvacEnabled: boolean) {
    for (const industry in DiscriminatorIndustry) {
      if (industry !== DiscriminatorIndustry.HVAC || isHvacEnabled) {
        this.translocoService
          .selectTranslate(`${industry.toLowerCase()}`, {}, this.translationScope)
          .pipe(
            map((localizedTranslation) => ({
              industry: industry as DiscriminatorIndustry,
              localisedIndustry: localizedTranslation,
              checked: false,
            })),
            take(1)
          )
          .subscribe((translationMap) => {
            translationMap.checked = this.applicationSettingsModel.selectedIndustries.includes(translationMap.industry);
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
    this.isSubmitEnabled = this.canSubmitApplicationSettings();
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

    this.isSubmitEnabled = this.canSubmitApplicationSettings();
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    //put first selected industry as default if the previous default is not in the selection
    if (!this.applicationSettingsModel.selectedIndustries.includes(this.applicationSettingsModel.industry)) {
      this.applicationSettingsModel.industry = this.applicationSettingsModel.selectedIndustries[0];
    }

    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  goToHome() {
    this.location.back();
  }

  private hasSelectedIndustry(): boolean {
    return this.applicationSettingsModel.selectedIndustries?.length > 0;
  }

  private canSubmitApplicationSettings(): boolean {
    return Boolean(this.applicationSettingsModel.region) && this.hasSelectedIndustry();
  }
}
