import { ToastService } from '@hcworkspace/toast';
import { LicenseFacade } from './../+state/license.facade';
import { RestLicenseService } from './../services/rest-license.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomerFacade } from '../+state/customer.facade';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { Router } from '@angular/router';
import { Customer } from '../+state/customer.reducer';
import { takeWhile, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit, OnDestroy {

  private custCountAlive = true;
  private singleCustomerAlive = true;
  private customerSelected = true;
  private entitlementsAlive = true;
  private honeycombProductSKU = this.restLicenseService.honeycombsku;
  private defaultLandingPage = this.restLicenseService.defaultLandingPage;
  private licenseLoadedAlive = true;

  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  selectedEntitlement$ = this.entitlementService.selectedEntitlement$;
  selectedLicense$ = this.licenseService.selectedLicense$;

  constructor(private customerService: CustomerFacade, 
    private entitlementService: EntitlementFacade,
    private toastService: ToastService,
    private licenseService: LicenseFacade, 
    private router: Router, 
    private restLicenseService: RestLicenseService) {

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

    // if there is only 1 customer the UI will not display -- license selection needs to be made based on the sole customer
    this.checkForSingleCustomer();
    this.onCustomerSelected();
    this.onEntitlementsLoaded();
    this.onEntitlementSelected();
    this.onLicenseLoaded();
  }

  private checkForSingleCustomer() {
    this.customerService.loaded$.pipe(takeWhile(() => this.custCountAlive), withLatestFrom(this.customerService.customerCount$))
      .subscribe(([isLoaded, count]) => {
        if (isLoaded && count < 2) {
          this.selectSingleCustomer();
        }
      });
  }

  private selectSingleCustomer() {
    this.customerService.singleCustomer$.pipe( 
      takeWhile( () =>  this.singleCustomerAlive )
     ).subscribe( customer => {
      this.customerService.selectCustomer(customer.id);
    })
  }


  private onCustomerSelected() {
    this.customerService.selectedCustomer$.pipe(takeWhile(() => this.customerSelected)).subscribe(selected => {
      if (selected !== undefined) {
        this.entitlementService.loadAll();
      }
    });
  }

  private onEntitlementsLoaded() {
    this.entitlementService.loaded$.pipe(takeWhile(() => this.entitlementsAlive), withLatestFrom(this.entitlementService.allEntitlement$))
      .subscribe(([isLoaded, allEntitlements]) => {
        if (isLoaded) {
          const target = allEntitlements.find(x => x.sku === this.honeycombProductSKU);
          if (target !== undefined) {
            this.entitlementService.selectEntitlement(target.id);
          }
          else {
            this.toastService.error('Not licensed for Honeycomb');
          }
        }
      });
  }

  private onEntitlementSelected() {
    this.entitlementService.selectedEntitlement$.pipe().subscribe(selected => {
      if (selected !== undefined) {
        this.licenseService.loadSingle();
      }
    });
  }

  private onLicenseLoaded() {
    this.licenseService.loaded$.pipe(takeWhile(() => this.licenseLoadedAlive), withLatestFrom(this.licenseService.allLicense$))
      .subscribe(([isLoaded, license]) => {
        if (isLoaded && license !== undefined) {
          this.licenseService.selectLicense(license.licenseId);
          this.router.navigate([this.defaultLandingPage]);
        }
      });
  }

  ngOnDestroy() {
    this.custCountAlive = false;
    this.singleCustomerAlive = false;
    this.customerSelected = false;
    this.entitlementsAlive = false;
    this.licenseLoadedAlive = false;
  }
}
