import { CustomerFacade, Customer, LicenseFacade } from '@hcworkspace/persist';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { takeWhile, withLatestFrom, filter } from 'rxjs/operators';
import { LicenseAcquisitionService } from '../services/license-aquistion.service';
import { LogsFacade } from '@hcworkspace/logger';

@Component({
  selector: 'mep-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})

// DEPRECATED IN FAVOR OF MEP-CUSTOMER
export class CustomersComponent implements OnInit, OnDestroy  {

  private alive = true;

  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  customerSelected$ = this.customerService.customerSelected$;
  selectedEntitlement$ = this.entitlementService.selectedEntitlement$;
  selectedLicense$ = this.licenseService.selectedLicense$;

  constructor(private customerService: CustomerFacade,
    private entitlementService: EntitlementFacade,
    private logsFacade: LogsFacade,
    private licenseService: LicenseFacade,
    private licenseAcquistionService: LicenseAcquisitionService
    ) {

    this.onValueChanged = this.onValueChanged.bind(this);

    customerService.loadAll();
  }

  onValueChanged(e) {
    const customer: Customer = e.value;
    this.customerService.selectCustomer(customer.id);
  }

  ngOnInit() {
    // TODO: set a boolean to true when we find an entitlement else
    // we have to log them out with a message telling them no license
    // per honeycomb product isn't in their list of entitlements

    // 'if' there is only 1 customer the UI will not display because it auto-selects the zeroth
    // -- license selection needs to be made based on the sole customer
    this.checkForSingleCustomer();
    this.onCustomerSelected();
  }

  private checkForSingleCustomer() {
    this.customerService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.customerService.customerCount$))
      .subscribe(([isLoaded, count]) => {
        if (isLoaded && count < 2) {
          this.selectSingleCustomer();
        }
        if (isLoaded && count === 0) {
          this.logsFacade.saveLog('User not associated with a customer', 'error');
        }
      });
  }

  private selectSingleCustomer() {
    this.customerService.singleCustomer$.pipe(
      filter(Boolean), // call Boolean constructor function on customer - makes customer false if undefined
      takeWhile(() =>  this.alive )
     ).subscribe(customer => {
      this.customerService.selectCustomer(customer.id);

    })
  }

  private onCustomerSelected() {
    this.licenseAcquistionService.acquireLicense();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
