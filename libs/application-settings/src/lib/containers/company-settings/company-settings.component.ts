import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { CompanySettings, RegionRecord, IndustryRecord } from '@hcworkspace/data-models/estimate-models';
import {take} from 'rxjs/operators';
import { AppSettingsStateService } from '../../application-services/state.service';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';
@Component({
  selector: 'mep-company-settings',
  templateUrl: './company-settings.component.html',
  styleUrls: ['./company-settings.component.scss']
})
export class CompanySettingsComponent implements OnInit {

  constructor(
      private appSettingsStateService: AppSettingsStateService,
      private appSettingsFacade: ApplicationSettingsFacade,
      private router: Router,
      private translocoService: TranslocoService
  ) {

    appSettingsFacade.companySettings$.pipe(take(1)).subscribe(
        settings => {
          this.companySettingsModel.industry = settings.industry;
          this.companySettingsModel.region = settings.region;
        }
    )
  }

  companySettingsModel: CompanySettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null
  };

  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA'),
    CH: this.translocoService.translate('region.CH')
  };

  industriesRecord: IndustryRecord = {
    Mechanical: this.translocoService.translate('region.mechanical'),
    Electrical: this.translocoService.translate('region.electrical')
  };

  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });

  industries = Object.entries(this.industriesRecord).map(([industryKey, industryValue]) => {
    return { industry: industryKey, localisedIndustry: industryValue };
  });

  isSubmitEnabled = false;

  onFormSubmit($event) {

  }

  ngOnInit() {
  }

  onCancel() {
    this.router.navigate(['estimates']);
  }
}
