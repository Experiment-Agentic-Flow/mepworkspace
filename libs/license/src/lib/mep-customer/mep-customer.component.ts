import { Component, OnInit } from '@angular/core';
import { CustomerFacade, Customer } from '@hcworkspace/persist';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit {

  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  customerSelected$ = this.customerService.customerSelected$;

  constructor(private customerService: CustomerFacade  ) { 
    this.onValueChanged = this.onValueChanged.bind(this);
  }

  onValueChanged(e) {
    const customer: Customer = e.value;
    this.customerService.selectCustomer(customer.id);
  }

  ngOnInit() {
  }

}
