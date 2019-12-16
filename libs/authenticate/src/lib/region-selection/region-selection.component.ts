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
  regionModel = <any>{ region: '' };
  companySettings: CompanySettings = <any>{};
  accountId: string;
  buttonOptions: any = {
    text: this.translocoService.translate('continue'),
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: 'btnSelectRegion' },
    width: '150px'
  };
  regionsRecord: RegionRecord = {
    UK: 'United Kingdom',
    US: 'United States',
    CA: 'Canada'
  };
  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { key: regionKey, value: regionValue };
  });

  selectBoxOptions: any = {
    items: this.regions,
    displayExpr: 'value',
    valueExpr: 'key',
    placeholder: this.translocoService.translate('region.selectBoxText'),
    readOnly: false
  };

  constructor(
    private customerFacade: CustomerFacade,
    private logsFacade: LogsFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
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
    this.customerFacade.region$
      .pipe(
        take(1),
        map((region: string) => {
          if (region && region.length > 0) {
            this.selectBoxOptions.readOnly = true;
            this.selectBoxOptions.placeholder = this.translocoService.translate('region.selectBoxTextReadOnly');
          }
        })
      )
      .subscribe();
  }

  onRegionSelectionFormSubmit(e) {
    e.preventDefault();
    //TODO: change this with the identifier for the current customer
    this.companySettings.luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';
    this.companySettings.tenant = this.accountId;
    this.companySettings.region = this.regionModel.region;

    this.customerFacade.addCustomerSettings(this.companySettings);
    this.customerFacade.region$
      .pipe(
        filter(region => region && region.length > 0),
        map(region => {
          if (region) {
            this.logsFacade.saveLog(
              'Region ' + this.companySettings.region + '  was added for the current customer ' + this.accountId
            );
            this.goToEstimates();
          }
        })
      )
      .subscribe();
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
