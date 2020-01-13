import { CustomerFacade, CompanySettings, Customer, RegionRecord } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { take, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxiItemComponent } from 'devextreme-angular/ui/nested/item-dxi';
import { Subscription } from 'rxjs';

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

  regionSubscription: Subscription;
  customerSubscription: Subscription;
  buttonText: string;
  selectBoxPlaceholder: string;
  isRegionSaved: boolean = false;
  constructor(
    private customerFacade: CustomerFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.selectBoxPlaceholder = this.translocoService.translate('region.selectBoxText');
    this.buttonText = this.translocoService.translate('continue');

    this.customerSubscription = this.customerFacade.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });

    this.regionSubscription = this.customerFacade.region$.pipe(take(1)).subscribe((region: string) => {
      if (region && region.length > 0) {
        this.isRegionSaved = true;
        this.selectBoxPlaceholder = this.translocoService.translate('region.selectBoxTextReadOnly');
      }
    });
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    if (this.companySettingsModel.region) {
      this.customerFacade.addCompanySettings(this.companySettingsModel);
      this.regionSubscription = this.customerFacade.region$
        .pipe(filter(region => region && region.length > 0))
        .subscribe(() => {
          this.goToEstimates();
        });
    }
  }

  ngOnDestroy() {
    this.regionSubscription.unsubscribe();
    this.customerSubscription.unsubscribe();
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
