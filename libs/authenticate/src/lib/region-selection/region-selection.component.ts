import { CustomerFacade, Region, CompanySettings, Customer } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxFormComponent } from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';
import { take, map } from 'rxjs/operators';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) regionForm: DxFormComponent;
  regionModel = <any>{ region: '' };
  companySettings: CompanySettings = <any>{};
  regions = Object.entries(Region).map(([key, value]) => {
    return { text: value, key: key };
  });
  accountId: string;

  constructor(private customerFacade: CustomerFacade, private logsFacade: LogsFacade, private router: Router) {
    this.customerFacade.selectedCustomer$
      .pipe(
        take(1),
        map((customer: Customer) => {
          if (customer && customer.accountId) {
            this.accountId = customer.accountId;
          }
        })
      )
      .subscribe();
  }

  ngOnInit() {}

  submitRegion(e) {
    e.preventDefault();

    //TODO: change this with the identifier for the current customer
    this.companySettings.luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';
    this.companySettings.tenant = this.accountId;
    this.companySettings.region = this.regionModel.region;
    this.customerFacade.addCustomerSettings(this.companySettings);

    this.logsFacade.saveLog('New Region saved' + this.companySettings.region);
    this.router.navigate(['']);
  }
}
