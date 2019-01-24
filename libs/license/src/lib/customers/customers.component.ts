import { AuthFacade, LineItemsFacade, CustomerFacade, Customer, RestLicenseService, LicenseFacade } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { Router } from '@angular/router';
import { takeWhile, withLatestFrom, filter } from 'rxjs/operators';
import { ConfigureMaterialView, ConfigureItemView } from '@hcworkspace/persist';

@Component({
  selector: 'mep-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit, OnDestroy {

  private alive = true;
  private selectedCustomerId: string;
  private honeycombProductSKU = this.restLicenseService.honeycombsku;

  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  selectedEntitlement$ = this.entitlementService.selectedEntitlement$;
  selectedLicense$ = this.licenseService.selectedLicense$;
  configureMaterialListSeed: ConfigureMaterialView[];
  configureMaterialListTenant: ConfigureMaterialView[];
  configureItemListSeed: ConfigureItemView[];
  configureItemListTenant: ConfigureItemView[];

  constructor(private customerService: CustomerFacade,
    private entitlementService: EntitlementFacade,
    private toastService: ToastService,
    private licenseService: LicenseFacade,
    private restLicenseService: RestLicenseService,
    private lineItemService: LineItemsFacade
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
    this.configureItemListTenant = new Array<ConfigureItemView>();
    this.configureItemListSeed = new Array<ConfigureItemView>();
    this.checkForSingleCustomer();
    this.onCustomerSelected();
    this.onEntitlementsLoaded();
    this.onEntitlementSelected();
    this.onLicenseLoaded();
  }

  private checkForSingleCustomer() {
    this.customerService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.customerService.customerCount$))
      .subscribe(([isLoaded, count]) => {
        if (isLoaded && count < 2) {
          this.selectSingleCustomer();
        }
        if (isLoaded && count === 0) {
          this.toastService.error('User not associated with a customer');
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
    this.customerService.selectedCustomer$.pipe(takeWhile(() => this.alive)).subscribe(selected => {
      if (selected !== undefined) {
        this.selectedCustomerId = selected.id;
        // this.authService.setCustomer(selected.name);
        this.lineItemService.setCustomer(selected.name);

        this.entitlementService.loadAll(this.selectedCustomerId);
      }
    });
  }

  private onEntitlementsLoaded() {
    this.entitlementService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.entitlementService.allEntitlement$))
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
        this.licenseService.loadSingle(this.selectedCustomerId, selected.sku);
      }
    });
  }

  private onLicenseLoaded() {
    this.licenseService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.licenseService.allLicense$))
      .subscribe(([isLoaded, license]) => {
        if (isLoaded && license !== undefined) {
          this.licenseService.selectLicense(license.licenseId);
        }
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
