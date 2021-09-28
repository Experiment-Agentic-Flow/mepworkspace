
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  customers$ = this.customerFacade.allCustomer$;
  trimbleLicense: TrimbleLicense;
  private unsubscribe = new Subject();

  constructor(private customerFacade: CustomerFacade) { }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
  }

  onCustomerSelected(customer: Customer): void {
    this.customerFacade.selectCustomer(customer.id);
  }
}

