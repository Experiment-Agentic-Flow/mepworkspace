import { Location } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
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
    tenant: null,
    regionSettings: null,
    isEditMode: false,
    estimationSettings: null,
  };

  mousedownEvent = new Event('mousedown');

  isRegionSaved = false;
  isSubmitDisabled = true;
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
    private location: Location,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.regionKeys = this.env.regionKeys;
  }

  ngOnInit() {
    this.appSettingsStateService.customer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.applicationSettingsModel.tenant = customer.accountId;
      }
    });

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((applicationSettings: ApplicationSettings) => {
      const appSettings: ApplicationSettings = cloneDeep(applicationSettings);
      this.applicationSettingsModel.region = appSettings.region;
      this.applicationSettingsModel.estimationSettings = appSettings.estimationSettings;
      this.isRegionSaved = Boolean(appSettings.region);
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

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onRegionChanged(e) {
    //Disable submit button if no region was selected
    this.isSubmitDisabled = !Boolean(this.applicationSettingsModel.region);
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    this.applicationSettingsModel.isEditMode = this.isEditOrReset;
    this.appSettingsFacade.buildApplicationSettingsByRegion(this.applicationSettingsModel);
  }

  goToHome() {
    this.location.back();
  }
}
