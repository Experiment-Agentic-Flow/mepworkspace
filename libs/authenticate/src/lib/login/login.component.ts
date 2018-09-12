import { Customer } from '@hcworkspace/license';
import { CustomerFacade } from '@hcworkspace/license';
import { SetToken } from './../+state/user.actions';
import { CredentialService, TpassVars } from './../services/credential.service';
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
  
  customers: Array<CustomerViewModel>;
  errorMessage: string;
  subscriptionAuthService: Subscription;
  authState: Observable<fromActionReducer.UserState>;
  tpassUrl: string;
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  defaultCust: string;
  tpaasLookupValues: TpassVars[];
  constructor(private credentialService: CredentialService,
    private toastService: ToastService, private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute,
    private customerService: CustomerFacade){  
      this.tpaasLookupValues = credentialService.getTpassList();
      this.customers = new Array<CustomerViewModel>();
      this.authState = this.store.select('auth');
      this.authState.subscribe(data => {
        this.authenticated = data.authenticated;
        if (this.authenticated) {
          this.customerService.loadAll();
        }
      });
      const custlist = this.customers$.subscribe(cust => {
        if(cust.length > 0){
          //default selected customer to first in list
          const firstCustomer = cust[0];
          this.customerService.selectCustomer(firstCustomer.id);
        cust.forEach(item => {
          this.customers.push({ ID: item.id, Name: item.name });
        });
       
      }});
    }
  authenticated: boolean;
  ngOnInit() {
   

    const tpassUrl = this.tpaasLookupValues.find(i => i.Name === 'tpassUrl');
    const redirectUrl = this.tpaasLookupValues.find(i => i.Name === 'redirectUrl');
    const clientIdQ = this.tpaasLookupValues.find(i => i.Name === 'clientIdQ');
    const clientId =  this.tpaasLookupValues.find(i => i.Name === 'consumerKey');
    const consumerSecret =  this.tpaasLookupValues.find(i => i.Name === 'consumerSecret');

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
            this.store.dispatch(new fromUserActions.SetToken(tpaasdata));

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
  const selectedCustomer = e.value.ID;
  // set the selected customerid per we'll need
  // customerid for the next callto get features
  this.customerService.selectCustomer(selectedCustomer);

  // TODO: 
  // get features for customer customer/{customerid}/features
  // feature object contains sku you use for requesting license.
}
   
  ngOnDestroy() {
    if (this.subscriptionAuthService) {
      this.subscriptionAuthService.unsubscribe();
    }
  }
}
