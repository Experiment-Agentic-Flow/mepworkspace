import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { CompanySettings, RegionRecord, DiscriminatorIndustry, Product } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../../application-services/state.service';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';
import { ApplicationSettingsConfig } from '../../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../../config/application-settings-config.service';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss'],
})
export class RegionSelectionComponent implements OnInit, OnDestroy {
  companySettingsModel: CompanySettings = {
    region: null,
    industry: null,
    tenant: null,
    regionSettings: null,
    isEditMode: false,
    selectedIndustries: []
  };

  mousedownEvent = new Event('mousedown');
  improveIndustrySelectionEnabled: boolean;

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
  unsubscribe = new Subject();
  skuRegionMappings: Product[] = [];
  userHome: string;

  constructor(
    @Inject(ApplicationSettingsConfigService) private settingsConfig: ApplicationSettingsConfig,
    private appSettingsStateService: AppSettingsStateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.isEditOrReset = this.router.url === '/companysettings';
    this.isCompanySettingsPending$ = this.appSettingsFacade.isCompanySettingsPending$.pipe(
      takeUntil(this.unsubscribe)
    );
  }

  ngOnInit() {

    this.appSettingsStateService.improveIndustrySelectionEnabled$.pipe(takeUntil(this.unsubscribe))
      .subscribe(isEnabled => {
        this.improveIndustrySelectionEnabled = isEnabled;
      });


    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industries.push(<any>{ industry: industry, localisedIndustry: localised, checked: false });
    }

    this.appSettingsStateService.customerId$.pipe(take(1)).subscribe((customerId: string) => {
        this.companySettingsModel.tenant = customerId;      
    });
    this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings: CompanySettings) => {
      this.companySettingsModel.industry = companySettings.industry;
      this.companySettingsModel.region = companySettings.region;
      this.companySettingsModel.estimationSettings = companySettings.estimationSettings;
      this.companySettingsModel.selectedIndustries = companySettings.selectedIndustries;
      this.isRegionSaved = !!companySettings.region;
      this.isIndustrySaved = !!companySettings.industry;

      if (!this.companySettingsModel.selectedIndustries || this.companySettingsModel.selectedIndustries.length < 1){
        this.companySettingsModel.selectedIndustries = this.companySettingsModel.industry ? [this.companySettingsModel.industry] : [];
      }

      this.industries.forEach((industry) => {
        industry.checked = this.companySettingsModel.selectedIndustries?.includes(industry.industry);
      })

    });


    this.appSettingsStateService.appUserRoutePath$.pipe(take(1)).subscribe(appRoutePath => {
      this.userHome = appRoutePath;
    });

    this.skuRegionMappings = [...this.settingsConfig.productSkus, ...this.settingsConfig.trialProductSkus];

    // Filter region options by SKU
    this.appSettingsStateService.productSku$.pipe(take(1)).subscribe((productSku) => {
      this.productSKU = productSku;
      // Restrict region options by product SKU
      const regionsMatched = this.skuRegionMappings.find(s => s.sku === this.productSKU)?.regions;
      if (regionsMatched) {
        this.allowedRegions = regionsMatched;

        // If a region is already selected outside of the "allowed" regions, let it appear in the list of options
        if (
          this.companySettingsModel &&
          this.companySettingsModel.region &&
          this.allowedRegions.indexOf(this.companySettingsModel.region) < 0
        ) {
          this.allowedRegions.push(this.companySettingsModel.region);
        }

        this.regions = Object.entries(this.regionsRecord)
          .filter((key) => regionsMatched.indexOf(key[0]) >= 0)
          .map(([regionKey, regionValue]) => {
            return { region: regionKey, localisedRegion: regionValue };
          });
      } else {
        this.regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
          return { region: regionKey, localisedRegion: regionValue };
        });
      }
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
    this.appSettingsFacade.buildCompanySettingsByRegion(this.companySettingsModel);
  }

  onSelectedIndustriesChanged(e, industry){   
    if(e.target.checked){
      this.companySettingsModel.selectedIndustries.push(industry)
    }else{
      this.companySettingsModel.selectedIndustries = 
        this.companySettingsModel.selectedIndustries.filter(x => x !== industry);
    }

    this.isSubmitEnabled = this.companySettingsModel.selectedIndustries.length > 0;
  }

  goToHome() {
    this.router.navigate([this.userHome]);
  }

  ngOnDestroy(): void {    
    this.unsubscribe.next();
  }
}
