import { takeUntil } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { Subject } from 'rxjs';
import { filter, first, takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss'],
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  selectedCustomer: Customer;
  customers: Customer[];
  customers$ = this.customerFacade.allCustomer$;
  trimbleLicense: TrimbleLicense;
  selectedCustomer$ = this.customerFacade.selectedCustomer$;
  previousCustomer: Customer;
  showBusy = false;
  mousedownEvent = new Event('mousedown');
  unsubscribe$ = new Subject();

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.customerFacade.allCustomer$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((x) => x.length > 0),
        first()
      )
      .subscribe((data) => {
        this.customers = _.cloneDeep(data);

        this.customers = this.customers.sort((a, b) =>
          a.name.toLowerCase().trim() > b.name.toLowerCase().trim() ? 1 : -1
        );
        if (!this.selectedCustomer) {
          this.selectedCustomer = this.customers[0];
        }
      });

    this.customerFacade.selectedCustomer$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((currentCustomer) => (this.previousCustomer = currentCustomer));
  }

  ngOnInit() {}

  onValueChanged(e) {
    this.selectedCustomer = e;
  }

  onSelectClicked(e) {
    if (e.target.localName === 'ng-select') {
      e.target.firstElementChild.dispatchEvent(this.mousedownEvent);
    }
  }

  onCompanySelectionFormSubmit(e) {
    if (this.previousCustomer != null && this.previousCustomer.id === this.selectedCustomer.id) {
      this.licenseFacade.sameCustomerSelection();
    } else {
      this.showBusy = true;
      this.licenseFacade.newCustomerSelection(this.selectedCustomer);
    }
  }

  ngOnDestroy() {
     this.unsubscribe$.next();
  }
}
