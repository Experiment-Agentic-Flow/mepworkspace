import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import {take, takeWhile} from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { CompanySettings, RegionRecord, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../../application-services/state.service';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';
import { Customer } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit, OnDestroy {
  companySettingsModel: CompanySettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null,
    isEditMode: false
  };

  mousedownEvent = new Event("mousedown");

  industryRegions = [
    'UK',
    'US',
    'CA',
    'CH',
  ];

  skuRegionMappings = {
    "SOF-TRIMMET-BR-TRIAL": [ 'UK', 'CH' ],
    "SUB-TRIMMET-BR-12M": [ 'UK', 'CH' ],
    "SOF-TRUEST-TRIAL": [ 'US', 'CA' ],
    "SUB-TRUEST-12M": [ 'US', 'CA' ],
    "SUB-ESTMEP-PRO-D": [ 'US', 'CA' ],
    "SUB-ACEEST-D": [ 'US', 'CA' ],
    "SUB-ABEST-D": [ 'US', 'CA' ],
    "SUB-ESTDEST-D": [ 'US', 'CA' ],
    "SUB-EST-ALL-D-NFR": ['US', 'CA'],
    'SUB-ESTMEP-PRO-EDU': ['US', 'CA'],
    'SUB-ABEST-EDU': ['US', 'CA'],
    'SUB-ACEST-EDU': ['US', 'CA'],
    'SUB-VDCPROPLUS-D': ['US', 'CA'],
    'SUB-VDCPROPLUS-EDU': ['US', 'CA'],
    'SUB-CADPROPLUS-NFR': ['US', 'CA'],
  }

  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA'),
    CH: this.translocoService.translate('region.CH')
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

  constructor(
    private appSettingsStateService: AppSettingsStateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.isCompanySettingsPending$ = this.appSettingsFacade.isCompanySettingsPending$.pipe(takeWhile(() => this.isAlive));
  }

  ngOnInit() {
    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised });
    }

    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });
    this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings: CompanySettings) => {
      this.companySettingsModel.industry = companySettings.industry;
      this.companySettingsModel.region = companySettings.region;
      this.companySettingsModel.estimationSettings = companySettings.estimationSettings;
      this.isRegionSaved = !!companySettings.region;
      this.isIndustrySaved = !!companySettings.industry;
    });

    // Filter region options by SKU
    this.appSettingsStateService.license$.pipe(take(1)).subscribe((license) => {
      this.productSKU = license.productSku;
      // Restrict region options by product SKU
      const regionsMatched = this.skuRegionMappings[this.productSKU];
      if(regionsMatched) {
        this.allowedRegions = regionsMatched;

        // If a region is already selected outside of the "allowed" regions, let it appear in the list of options
        if(this.companySettingsModel && this.companySettingsModel.region && this.allowedRegions.indexOf(this.companySettingsModel.region) < 0){
          this.allowedRegions.push(this.companySettingsModel.region);
        }

        this.regions = Object.entries(this.regionsRecord)
          .filter((key) => regionsMatched.indexOf(key[0]) >= 0 )
          .map(([regionKey, regionValue]) => {
            return { region: regionKey, localisedRegion: regionValue };
          });
      }
      else {
        this.regions = Object.entries(this.regionsRecord)
        .map(([regionKey, regionValue]) => {
          return { region: regionKey, localisedRegion: regionValue };
        });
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
    if(this.industryRegions.indexOf(selectedRegion) !== -1) {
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
    this.appSettingsFacade.buildCompanySettingsByRegion(this.companySettingsModel);
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
