import { Component, OnDestroy, OnInit } from '@angular/core';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import cloneDeep from 'lodash/cloneDeep';
import { filter, first, takeWhile } from 'rxjs/operators';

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
        this.customers = cloneDeep(data);
      });

    this.customerFacade.selectedCustomer$
      .pipe(takeWhile(() => this.alive))
      .subscribe((currentCustomer) => (this.previousCustomer = currentCustomer));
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
