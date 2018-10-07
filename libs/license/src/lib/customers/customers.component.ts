import { LicenseFacade } from './../+state/license.facade';
import { RestLicenseService } from './../services/rest-license.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CustomerFacade } from '../+state/customer.facade';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { Router } from '@angular/router';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { Customer } from '../+state/customer.reducer';


@Component({
  selector: 'mep-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  @ViewChild(DxSelectBoxComponent) selectBox: DxSelectBoxComponent
  customers$: any;
  selectedCustomer$: any;
  entitlement$ = this.entitlementService.allEntitlement$;
  customerLoaded$ = this.customerService.loaded$
  entitlementLoaded$ = this.entitlementService.loaded$
  license$ = this.licenseService.allLicense$;
  licenseLoaded$ = this.licenseService.loaded$;
  selectedLicense$ = this.licenseService.selectedLicense$;
  selectedCustomerId: string;
  selectedEntitlement$: any;
  customers: Array<Customer>;

  constructor(private customerService: CustomerFacade, private entitlementService: EntitlementFacade, 
    private licenseService: LicenseFacade, private router: Router, private restLicenseService: RestLicenseService) {
    this.onValueChanged = this.onValueChanged.bind(this);
    this.customers = new Array<Customer>();
    customerService.loadAll();

    this.selectedCustomer$ = this.customerService.selectedCustomer$
    this.customers$ = this.customerService.allCustomer$

    this.customers$.subscribe(cust => {
      if (cust.length > 0) {

        this.selectedCustomer$.subscribe(selectedCust => {
          if (!selectedCust) {
            this.customerService.selectCustomer(cust[0].id);
            this.customers = cust;
          }
        });
      }
    });

    this.selectedCustomer$.subscribe(cust => {
      console.log('customer selected');
      this.entitlementService.loadAll();

    });

    const honeycombProductSKU = this.restLicenseService.honeycombsku;

    this.entitlement$.subscribe(checkForSku => {
      if (checkForSku) {
        checkForSku.forEach(element => {
          if (element.sku === honeycombProductSKU) {
            //call the entitlement facade to set the selected entitlement record
            this.entitlementService.selectEntitlement(element.id);
            this.selectedEntitlement$ = this.entitlementService.selectedEntitlement$;

            this.selectedEntitlement$.subscribe(foundASku => {
              if (foundASku) {
                this.licenseService.loadSingle();// dev note: really loading a single license

                if (this.licenseLoaded$) {
                  this.license$.subscribe(foundLicense => {

                    if (foundLicense) {
                      this.licenseService.selectLicense(foundLicense.licenseId);
                    }

                  });
                }
              }
            });
            const defaultLandingPage = this.restLicenseService.defaultLandingPage;
            this.router.navigate([defaultLandingPage]);

            // TODO: set a boolean to true when we find an entitlement else
            // we have to log them out with a message telling them no license
            // per honeycomb product isn't in their list of entitlements
          }
        })
      }
    });


  }


  onValueChanged(e) {
    const custKey = Object.keys(e.value)[0];
    this.selectedCustomerId = e.value[custKey];
    // set the selected customerid per we need
    // customerid for the next callto get features
    this.customerService.selectCustomer(this.selectedCustomerId);

  }

  ngOnInit() {
     
  }

  

}
