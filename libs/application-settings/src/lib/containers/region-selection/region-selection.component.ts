import { Component, OnInit, ViewChild } from '@angular/core';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxiItemComponent } from 'devextreme-angular/ui/nested';
import { Router } from '@angular/router';
import { CompanySettings, RegionRecord, Customer } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../../application-services/state.service';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild('regionSelectBox', { static: true }) regionSelectBox: DxiItemComponent;
  companySettingsModel: CompanySettings = {
    region: null,
    tenant: null,
    regionSettings: null
  };

  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA'),
    CH: this.translocoService.translate('region.CH')
  };
  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });
  buttonText: string;
  selectBoxPlaceholder: string;
  isRegionSaved: boolean = false;
  showBusy: boolean = false;
  constructor(
    private appSettingsStateService: AppSettingsStateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.selectBoxPlaceholder = this.translocoService.translate('region.selectBoxText');
    this.buttonText = this.translocoService.translate('continue');

    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });

    this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings: CompanySettings) => {
      if (companySettings.region && companySettings.region.length > 0) {
        this.isRegionSaved = true;
        this.selectBoxPlaceholder =
          this.translocoService.translate('region.selectBoxTextReadOnly') + this.regionsRecord[companySettings.region];
      }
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

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    this.showBusy = true;
    if (this.companySettingsModel.region) {
      this.appSettingsFacade.addCompanySettings(this.companySettingsModel);
    }
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
