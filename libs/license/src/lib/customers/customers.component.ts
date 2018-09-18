import { Component, OnInit } from '@angular/core';
import { CustomerViewModel } from './customerView.model';
import { CustomerFacade } from '../+state/customer.facade';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { EntitlementVars, CredentialService } from '../../../../authenticate/src/lib/services/credential.service';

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
  entitlementEnvValues: EntitlementVars[];

  constructor(private customerService: CustomerFacade, private entitlementService: EntitlementFacade, private credentialService: CredentialService) { 
    customerService.loadAll();

    this.entitlementEnvValues = credentialService.getLicenseList();

    // customerService.loaded$.subscribe( result => {
    //   if (result) {
    //     customerService.allCustomer$.subscribe( cust => {
    //       if (cust.length > 0) {
    //         customerService.selectCustomer(cust[0].id);
    //       }
          
    //     })

    //   }
    // })

    
    // const custlist = this.customers$.subscribe(cust => {

    //   if (cust.length > 0) {
    //     //default selected customer to first in list
    //     this.firstCustomer = cust[0].id;
    //     this.customerService.selectCustomer(this.firstCustomer);
    //     cust.forEach(item => {
    //       this.customers.push({ ID: item.id, Name: item.name });
    //     });

    //   }
    // });

    //subscribe to changes in selected customer and get features
    // this.selectedCustomer$.subscribe(currentCust => {

    //   //fetch all entitlements for customer
    //   if (currentCust) {
    //     this.entitlementService.loadAll();
    //   }

    // });

    const honeycombProductSKU = this.entitlementEnvValues.find(i => i.Name === 'honeycombProductSKU');
    this.entitlement$.subscribe(checkForSku => {
      if (checkForSku) {
        checkForSku.forEach(element => {
          if (element.sku === honeycombProductSKU.Value) {
            //call the entitlement facade to set the selected entitlement record
            this.entitlementService.selectEntitlement(element.id);

            // TODO: set a boolean to true when we find an entitlement else
            // we have to log them out with a message telling them no license
            // per honeycomb product isn't in their list of entitlements
          }
        })
      }

    }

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
