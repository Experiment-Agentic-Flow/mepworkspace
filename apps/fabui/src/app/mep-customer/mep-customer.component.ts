import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { cloneDeep } from 'lodash';
import { Subject } from 'rxjs';
import { filter, first, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, TranslocoModule, SharedUserInterfaceMepSpinnerModule],
})
export class MepCustomerComponent implements OnDestroy {
  private readonly customerFacade = inject(CustomerFacade);
  private readonly licenseFacade = inject(LicenseFacade);

  selectedCustomer: Customer;
  customers: Customer[];
  customers$ = this.customerFacade.allCustomer$;
  trimbleLicense: TrimbleLicense;
  previousCustomer: Customer;
  showBusy = false;
  mousedownEvent = new Event('mousedown');
  unsubscribe$ = new Subject<void>();

  constructor() {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.customerFacade.allCustomer$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((x) => x.length > 0),
        first()
      )
      .subscribe((data) => {
        this.customers = cloneDeep(data);

        this.customers = this.customers.sort((a, b) =>
          a.accountName.toLowerCase().trim() > b.accountName.toLowerCase().trim() ? 1 : -1
        );
        if (!this.selectedCustomer) {
          this.selectedCustomer = this.customers[0];
        }
      });

    this.customerFacade.customer$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((currentCustomer) => (this.previousCustomer = currentCustomer));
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
    if (
      this.previousCustomer != null &&
      this.previousCustomer.accountId === this.selectedCustomer.accountId &&
      this.previousCustomer.sku === this.selectedCustomer.sku
    ) {
      this.licenseFacade.license$.pipe(takeUntil(this.unsubscribe$)).subscribe((license) => {
        if (license == null) {
          this.licenseFacade.newCustomerSelection(this.selectedCustomer);
        } else {
          this.licenseFacade.sameCustomerSelection();
        }
      });
    } else {
      this.showBusy = true;
      this.licenseFacade.newCustomerSelection(this.selectedCustomer);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
