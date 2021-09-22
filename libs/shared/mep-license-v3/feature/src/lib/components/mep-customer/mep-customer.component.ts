
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.css']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  customers$ = this.customerFacade.allCustomer$;
  trimbleLicense: TrimbleLicense;
  isAlive: boolean = true;

  constructor(private customerFacade: CustomerFacade) { }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  ngOnInit(): void {
  }

  onCustomerSelected(customer: Customer): void {
    this.customerFacade.selectCustomer(customer.id);
  }
}

