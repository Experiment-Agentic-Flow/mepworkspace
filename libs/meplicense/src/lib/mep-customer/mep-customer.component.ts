import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, filter, first } from 'rxjs/operators';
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
  previousCustomer: Customer;
  showBusy = false;

  mousedownEvent = new Event('mousedown');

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
        this.customers = data;
      });

    this.mepLicenseApi.selectedCustomer$
      .pipe(takeWhile(() => this.alive))
      .subscribe(currentCustomer => (this.previousCustomer = currentCustomer));
  }

  ngOnInit() {
    if (this.customers) {
      this.customers = this.customers.sort((a, b) =>
        a.accountName.toLowerCase().trim() > b.accountName.toLowerCase().trim() ? 1 : -1
      );

      if (!this.selectedCustomer) {
        this.selectedCustomer = this.customers[0];
      }
    }
  }

  onValueChanged(e) {
    this.selectedCustomer = e;
  }

  // Added to simplify testing by providing a means of opening the select elements
  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onCompanySelectionFormSubmit(e) {
    if (this.previousCustomer != null && this.previousCustomer.accountId === this.selectedCustomer.accountId) {
      this.mepLicenseApi.sameCustomerSelection();
    } else {
      this.showBusy = true;
      this.mepLicenseApi.newCustomerSelection(this.selectedCustomer);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
