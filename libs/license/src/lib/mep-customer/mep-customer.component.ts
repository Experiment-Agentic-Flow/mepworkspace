import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomerFacade, Customer, LicenseFacade } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  customerSelected$ = this.customerService.customerSelected$;
  trialExpired$ = this.licenseFacade.trialExpired$;
  alive = true;

  constructor(private customerService: CustomerFacade, private licenseFacade: LicenseFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);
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
