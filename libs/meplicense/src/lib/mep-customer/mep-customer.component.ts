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
  selectedCustomer: Customer;
  customers: Customer[];
  customers$ = this.mepLicenseApi.allCustomer$;
  selectedCustomer$ = this.mepLicenseApi.selectedCustomer$;
  showBusy: boolean = false;

  mousedownEvent = new Event("mousedown");

  constructor(private mepLicenseApi: MepLicenseApi) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.mepLicenseApi.allCustomer$
      .pipe(
        takeWhile(() => this.alive),
        filter(x => x.length > 0),
        watch('mep customers', 10),
        first()
      )
      .subscribe(data => {
        if(data) {
          this.customers = data;
        }
      });

    if(this.customers && this.customers.every(x => x.accountName)) {
      this.customers = this.customers.sort((a, b) => (a.accountName.toLowerCase().trim() > b.accountName.toLowerCase().trim() ? 1 : -1));
    }
  }


  onValueChanged(e) {
    this.selectedCustomer = e;
  }

  ngOnInit() {
    if(this.mepLicenseApi.customerCount$) {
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
    
    if(!this.selectedCustomer && this.customers) {
      this.selectedCustomer = this.customers[0];
    }
  }

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if(e.target.localName === "ng-select") {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onCompanySelectionFormSubmit(e) {
    this.mepLicenseApi.selectCustomer(this.selectedCustomer);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
