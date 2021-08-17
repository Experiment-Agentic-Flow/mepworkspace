import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, filter, first } from 'rxjs/operators';
import { Customer, CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import * as _ from 'lodash';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss'],
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  alive = true;
  selectedCustomer: Customer;
  customers: Customer[];
  customers$ = this.customerFacade.allCustomer$;
  selectedCustomer$ = this.customerFacade.selectedCustomer$;
  previousCustomer: Customer;
  showBusy = false;

  mousedownEvent = new Event('mousedown');

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.customerFacade.allCustomer$
      .pipe(
        takeWhile(() => this.alive),
        filter((x) => x.length > 0),
        first()
      )
      .subscribe((data) => {
        this.customers = data;
      });

    this.customerFacade.selectedCustomer$
      .pipe(takeWhile(() => this.alive))
      .subscribe((currentCustomer) => (this.previousCustomer = currentCustomer));
  }

  ngOnInit() {
    if (this.customers) {
      let sortedCustomers = _.cloneDeep(this.customers);
      sortedCustomers.sort((a, b) =>
        a.accountName.toLowerCase().trim() > b.accountName.toLowerCase().trim() ? 1 : -1
      );

      if (!_.isEqual(sortedCustomers, this.customers)) {
        this.customers = sortedCustomers;
      }

      if (!this.selectedCustomer) {
        this.selectedCustomer = this.customers[0];
      }
    }
  }

  onValueChanged(e) {
    this.selectedCustomer = e;
  }

  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onCompanySelectionFormSubmit(e) {
    if (this.previousCustomer != null && this.previousCustomer.accountId === this.selectedCustomer.accountId) {
      this.licenseFacade.sameCustomerSelection();
    } else {
      this.showBusy = true;
      this.licenseFacade.newCustomerSelection(this.selectedCustomer);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
