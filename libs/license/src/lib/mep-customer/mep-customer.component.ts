import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomerFacade, Customer, LicenseFacade } from '@hcworkspace/persist';
import { takeWhile, filter, first } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  alive = true;
  customers: Customer[];


  constructor(private customerService: CustomerFacade, private licenseFacade: LicenseFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

    customerService.allCustomer$.pipe(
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
    this.customerService.selectCustomer(customer);
  }

  ngOnInit() {
    this.customerService.customerCount$.pipe(
      watch('customer component checking count', 360),
      takeWhile(() => this.alive)

    ).subscribe(count => {
      if (count === 0) {
        this.licenseFacade.requestTrial();
      }
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
