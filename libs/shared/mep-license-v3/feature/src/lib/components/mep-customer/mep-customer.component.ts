
import { takeWhile } from 'rxjs/operators';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { LicenseType } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/license-type.enum';
import { Observable } from 'rxjs';
import { Customer, CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { License } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/license.model';
import { TrimbleLicense } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/trimble-license.model';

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

