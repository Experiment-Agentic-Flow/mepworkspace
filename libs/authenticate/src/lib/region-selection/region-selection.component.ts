import { CompanySettings, Customer, RegionRecord } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxiItemComponent } from 'devextreme-angular/ui/nested/item-dxi';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { StateService } from '../application-services/state.service';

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
    CA: this.translocoService.translate('region.CA')
  };
  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });

  companySettingsSubscription: Subscription;
  customerSubscription: Subscription;
  buttonText: string;
  selectBoxPlaceholder: string;
  isRegionSaved: boolean = false;
  constructor(private customerStateService: StateService, private router: Router, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.selectBoxPlaceholder = this.translocoService.translate('region.selectBoxText');
    this.buttonText = this.translocoService.translate('continue');

    this.customerSubscription = this.customerStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });

    this.companySettingsSubscription = this.customerStateService.companySettings$.pipe(take(1)).subscribe((companySettings: CompanySettings) => {
      if (companySettings.region && companySettings.region.length > 0) {
        this.isRegionSaved = true;
        this.selectBoxPlaceholder = this.translocoService.translate('region.selectBoxTextReadOnly') + this.regionsRecord[companySettings.region];
      }
    });
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    if (this.companySettingsModel.region) {
      this.customerStateService.addCompanySettings(this.companySettingsModel);
    }
  }

  ngOnDestroy() {
    this.companySettingsSubscription.unsubscribe();
    this.customerSubscription.unsubscribe();
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
