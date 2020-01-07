import { CustomerFacade, CompanySettings, Customer, RegionRecord } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxFormComponent } from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';
import { take, map, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) regionForm: DxFormComponent;
  companySettingsModel: CompanySettings = {
    //TODO: change this with the identifier for the current customer
    luckinsIdentifier: '94940055004600E4989D000059DF01070007B70037AAD559',
    region: null,
    tenant: null
  };
  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA')
  };
  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });

  selectBoxOptions = {
    items: this.regions,
    displayExpr: 'localisedRegion',
    valueExpr: 'region',
    placeholder: this.translocoService.translate('region.selectBoxText'),
    readOnly: false
  };

  buttonText: string;

  constructor(
    private customerFacade: CustomerFacade,
    private logsFacade: LogsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.customerFacade.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });
    this.customerFacade.region$.pipe(take(1)).subscribe((region: string) => {
      if (region && region.length > 0) {
        this.selectBoxOptions.readOnly = true;
        this.selectBoxOptions.placeholder = this.translocoService.translate('region.selectBoxTextReadOnly');
      }
    });
    this.buttonText = this.translocoService.translate('continue');
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    if (this.companySettingsModel.region) {
      this.customerFacade.addCustomerSettings(this.companySettingsModel);
      this.customerFacade.region$.pipe(filter(region => region && region.length > 0)).subscribe(() => {
        this.logsFacade.saveLog('Region ' + this.companySettingsModel.region +'  was added for the current customer ' + this.companySettingsModel.tenant);
        this.goToEstimates();
      });
    }
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
