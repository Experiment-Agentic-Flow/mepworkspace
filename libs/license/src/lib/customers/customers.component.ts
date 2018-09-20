import { RestLicenseService } from './../services/rest-license.service';
import { Component, OnInit } from '@angular/core';
import { CustomerViewModel } from './customerView.model';
import { CustomerFacade } from '../+state/customer.facade';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  
  customers: CustomerViewModel[];
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  entitlement$ = this.entitlementService.allEntitlement$;
  firstCustomer: string;
  selectedEntitlement$: any;

  constructor(private customerService: CustomerFacade, private entitlementService: EntitlementFacade, private licenseSerivce: RestLicenseService , private router: Router) { 
    customerService.loadAll();

    const honeycombProductSKU = this.licenseSerivce.honeycombsku;

    this.entitlement$.subscribe(checkForSku => {
      if (checkForSku) {
        checkForSku.forEach(element => {
          if (element.sku === honeycombProductSKU) {
            //call the entitlement facade to set the selected entitlement record
            this.entitlementService.selectEntitlement(element.id);
            this.selectedEntitlement$ = this.entitlementService.selectedEntitlement$;

            this.router.navigate(['default']);

            // TODO: set a boolean to true when we find an entitlement else
            // we have to log them out with a message telling them no license
            // per honeycomb product isn't in their list of entitlements
          }
        })
      }
    })
  }

  onValueChanged(e) {

    // defaults to first one and does it's thing
    // if user changes select box option, it will fire on change
    const selectedCustomer = e.value;
    // set the selected customerid per we'll need
    // customerid for the next callto get features
    this.customerService.selectCustomer(selectedCustomer);

    // TODO: 
    // get features for customer customer/{customerid}/features
    // feature object contains sku you use for requesting license.
  }


  ngOnInit() {
    this.selectedCustomer$.subscribe( selected => {
      console.log('customer selected');
      this.entitlementService.loadAll();
    })
  }


  

}
