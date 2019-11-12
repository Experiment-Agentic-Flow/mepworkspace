import { MepLicenseApi } from './../publicapi/MepLicenseApi'
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Customer } from './../models/customer-model'
import { takeWhile, filter, first } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  alive = true;
  customers: Customer[];
  customers$ = this.appApi.allCustomer$;
  selectedCustomer$ = this.appApi.selectedCustomer$;
  
  constructor(private appApi : MepLicenseApi) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.appApi.allCustomer$.pipe(
      takeWhile(() => this.alive),
      filter(x => x.length > 0),
      watch('mep customers', 10),
      first()
    ).subscribe(
      data => {
        this.customers = data;
      }
    );
  }

  onValueChanged(e) {
    const customer: Customer = e.value;
    this.appApi.selectCustomer(customer);
  }

  ngOnInit() {
    this.appApi.customerCount$.pipe(
      watch('customer component checking count', 360),
      takeWhile(() => this.alive)

    ).subscribe(count => {
      if (count === 0) {
        this.appApi.requestTrial();
      }
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
