import { Router } from '@angular/router';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, filter, first, take } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { Customer } from '@hcworkspace/data-models/estimate-models';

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
  selectedCustomer: Customer;

  constructor(private mepLicenseApi: MepLicenseApi, private router: Router) {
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

    this.mepLicenseApi.selectedCustomer$
      .pipe(takeWhile(() => this.alive))
      .subscribe(currentCustomer => (this.selectedCustomer = currentCustomer));
  }

  onValueChanged(e) {
    const customer: Customer = e.value;

    if (this.selectedCustomer != null && this.selectedCustomer.accountId === customer.accountId) {
      this.mepLicenseApi.sameCustomerSelection();
    } else {
      this.mepLicenseApi.newCustomerSelection(customer);
    }
  }

  ngOnInit() {}

  ngOnDestroy() {
    this.alive = false;
  }
}
