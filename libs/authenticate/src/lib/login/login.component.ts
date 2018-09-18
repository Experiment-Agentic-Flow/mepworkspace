import { entitlementQuery } from './../../../../license/src/lib/+state/entitlement.selectors';
import { filter } from 'rxjs/operators';
import { CustomerFacade, LicenseFacade, Customer, EntitlementFacade } from '@hcworkspace/license';
import { SetToken } from './../+state/user.actions';
import { CredentialService, TpassVars, EntitlementVars } from './../services/credential.service';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Product } from '../model/credentials.model'
import { Subscription } from 'rxjs';
import * as fromActionReducer from '../+state/user.reducer'
import * as fromUserActions from '../+state/user.actions';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';

import { CustomerViewModel } from './customerView.model';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {

  customers: Array<Customer>;
  errorMessage: string;
  subscriptionAuthService: Subscription;
  authState: Observable<fromActionReducer.UserState>;
  tpassUrl: string;
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  entitlement$ = this.entitlementService.allEntitlement$;
  selectedEntitlement$ = this.entitlementService.selectedEntitlement$;
  license$ = this.licenseService.allLicense$;
  licenseLoaded$ = this.licenseService.loaded$;
  selectedLicense$ = this.licenseService.selectedLicense$;
  defaultCust: string;
  tpaasEnvValues: TpassVars[];
  entitlementEnvValues: EntitlementVars[];
  authenticated: boolean;
  selectedCustomerId: string;
  licId: string;
  constructor(private credentialService: CredentialService,
    private toastService: ToastService, private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute,
    private customerService: CustomerFacade, private entitlementService: EntitlementFacade,
    private licenseService: LicenseFacade) {
    this.tpaasEnvValues = credentialService.getTpassList();
    this.entitlementEnvValues = credentialService.getLicenseList();
    this.customers = new Array<Customer>();
    this.authState = this.store.select('auth');
    this.authState.subscribe(data => {

      if (data) {
        this.authenticated = data.authenticated;
        if (this.authenticated) {
          this.customerService.loadAll();
        }
      }
    });

    const custlist = this.customers$.subscribe(cust => {
      if (cust.length > 0) {

        this.selectedCustomer$.subscribe(selectedCust => {
          if (!selectedCust) {
            this.customerService.selectCustomer(cust[0].id);
            this.customers = cust;
          }
        });
      }
    });


    //subscribe to changes in selected customer and get features
    this.selectedCustomer$.subscribe(currentCust => {

      //fetch all entitlements for customer
      if (currentCust) {
        this.entitlementService.loadAll();
      }

    });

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
    );

    // now listen for selected entitlement and request the license with that sku and customerid
    // call license facade to request a license for the given customerid and sku
    this.selectedEntitlement$.subscribe(foundASku => {
      if (foundASku) {
        this.licenseService.loadSingle();// dev note: really loading a single license
      }
    });

    if (this.licenseLoaded$) {
      this.license$.subscribe(foundLicense => {

        if (foundLicense) {
          this.licenseService.selectLicense(foundLicense.licenseId);
        }

      });
    }
  }


  ngOnInit() {
    const tpassUrl = this.tpaasEnvValues.find(i => i.Name === 'tpassUrl');
    const redirectUrl = this.tpaasEnvValues.find(i => i.Name === 'redirectUrl');
    const clientIdQ = this.tpaasEnvValues.find(i => i.Name === 'clientIdQ');
    const clientId = this.tpaasEnvValues.find(i => i.Name === 'consumerKey');
    const consumerSecret = this.tpaasEnvValues.find(i => i.Name === 'consumerSecret');

    this.authState.subscribe(data => {
      this.authenticated = data.authenticated;

      if (!this.authenticated) {
        this.tpassUrl = tpassUrl.Value + redirectUrl.Value + clientIdQ.Value + clientId.Value;

        // devnote: this variable is returned from tpass
        const code = this.route.snapshot.queryParams.code;
        // devnote:  if code is empty call tpass 
        // else call authentication service via credentialservice sending code sent from tpaas
        if (code === undefined) {
          window.location.href = this.tpassUrl;
        }
        else {
          const product = new Product();

          product.consumerKey = clientId.Value;
          product.consumerSecret = consumerSecret.Value;
          product.redirectUrl = redirectUrl.Value;

          this.subscriptionAuthService = this.credentialService.loginAuthViaTpass(code, product).subscribe(tpaasdata => {
            if (tpaasdata) {
              this.store.dispatch(new fromUserActions.SetToken(tpaasdata));
            }
          },
            (errorResponse) => {

              console.log(errorResponse);
            });
        }
      }

    });
  }

  onValueChanged(e) {

    // defaults to first one and does it's thing
    // if user changes select box option, it will fire on change
    const custKey = Object.keys(e.value)[0];
    this.selectedCustomerId = e.value[custKey];
    // set the selected customerid per we'll need
    // customerid for the next callto get features
    this.customerService.selectCustomer(this.selectedCustomerId);
  }

  ngOnDestroy() {
    if (this.subscriptionAuthService) {
      this.subscriptionAuthService.unsubscribe();
    }
  }
}
