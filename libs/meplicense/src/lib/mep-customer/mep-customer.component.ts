import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, filter, first } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/application-settings';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  alive = true;
  customers: Customer[];
  customers$ = this.mepLicenseApi.allCustomer$;
  selectedCustomer$ = this.mepLicenseApi.selectedCustomer$;

  constructor(private mepLicenseApi: MepLicenseApi,  private appSettingsStateService: StateService) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.mepLicenseApi.allCustomer$
      .pipe(
        takeWhile(() => this.alive),
        filter(x => x.length > 0),
        watch('mep customers', 10),
        first()
      )
      .subscribe(data => {
        this.customers = data;
      });
  }

  onValueChanged(e) {
    const customer: Customer = e.value;
    this.mepLicenseApi.selectCustomer(customer);
    this.appSettingsStateService.clearCompanySettings(customer.accountId);
  }

  ngOnInit() {
    this.mepLicenseApi.customerCount$
      .pipe(
        watch('customer component checking count', 360),
        takeWhile(() => this.alive)
      )
      .subscribe(count => {
        if (count === 0) {
          this.mepLicenseApi.requestTrial();
        }
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
