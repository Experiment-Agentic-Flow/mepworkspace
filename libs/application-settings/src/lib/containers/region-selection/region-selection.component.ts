import { Component, OnInit } from '@angular/core';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { CompanySettings, RegionRecord, IndustryRecord, Customer } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../../application-services/state.service';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  companySettingsModel: CompanySettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null
  };

  mousedownEvent = new Event("mousedown");

  industryRegions = [
    'UK',
    'US',
    'CA',
    'CH',
  ];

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

  isRegionSaved: boolean = false;
  isIndustrySaved: boolean = false;
  isIndustryRequired: boolean = false;
  isIndustryEnabled: boolean = false;
  isSubmitEnabled: boolean = false;
  isEditOrReset: boolean = false;
  showBusy: boolean = false;

  constructor(
    private appSettingsStateService: AppSettingsStateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
  }

  ngOnInit() {
    this.appSettingsStateService.isIndustryRequired$.pipe(take(1)).subscribe((isIndustryRequired: boolean) => {
      this.isIndustryRequired = isIndustryRequired;
    });

    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });

    this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings: CompanySettings) => {
      this.companySettingsModel.industry = companySettings.industry;
      this.companySettingsModel.region = companySettings.region;
      this.isRegionSaved = !!companySettings.region;
      this.isIndustrySaved = !!companySettings.industry;
    });

    this.appSettingsStateService.showSwissRegion$.pipe(take(1)).subscribe((showSwissRegion: boolean) => {
      if (!showSwissRegion) {
        const chRegionIndex = this.regions.findIndex(option => option.region === 'CH');
        if (chRegionIndex !== -1) {
          this.regions.splice(chRegionIndex, 1);
        }
      }
    });
  }

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if(e.target.localName === "ng-select") {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onRegionChanged(e) {
    this.isSubmitEnabled = false;
    this.isIndustryEnabled = false;

    const selectedRegion = this.companySettingsModel.region;
    if(this.isIndustryRequired && this.industryRegions.indexOf(selectedRegion) !== -1) {
      this.isIndustryEnabled = true;
      this.onIndustryChanged(e);
    } else {
      this.companySettingsModel.industry = "Mechanical";
      this.isSubmitEnabled = true;
    }
  }

  onIndustryChanged(e) {
    this.isSubmitEnabled = !!this.companySettingsModel.industry;
  }

  onRegionSelectionFormSubmit(e) {
    /* This is done intentionally. The below condition SHOULD be removed as a part of the HON-4790 (because that issue deals with Edit and Save functionality
    When this is triggered normally, i.e. when the asked to select for the very first time, this should work as expected.*/
    /*************************************/
    if (this.isEditOrReset){
      console.log('Update triggered..');
      //Perhaps implement and call an updateCompanySettings() method ?
      return;
    }
    /************************************/
    e.preventDefault();
    this.showBusy = true;
    this.appSettingsFacade.buildCompanySettingsByRegion(this.companySettingsModel);
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
