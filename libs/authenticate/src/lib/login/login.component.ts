import { Customer } from '@hcworkspace/license';
import { CustomerFacade } from '@hcworkspace/license';
import { SetToken } from './../+state/user.actions';
import { environment } from './../environments/environment';
import { CredentialService } from './../services/credential.service';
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
  defaultCust: string;
  
  constructor(private credentialService: CredentialService,
    private toastService: ToastService, private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute,
    private customerService: CustomerFacade){  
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
        cust.forEach(item => {
          this.customers.push({ ID: item.id, Name: item.name });
        });
       
      }});
    }
  authenticated: boolean;
  ngOnInit() {
   
    const tpassUrl = environment.tpassUrl;
    const redirectUrl = environment.redirectUrl;
    const clientIdQ = environment.clientIdQ;
    const clientId = environment.consumerKey;
  
    this.authState.subscribe(data => {
      this.authenticated = data.authenticated;

      if (!this.authenticated) {
        this.tpassUrl = tpassUrl + redirectUrl + clientIdQ + clientId;

        // devnote: this variable is returned from tpass
        const code = this.route.snapshot.queryParams.code;
        // devnote:  if code is empty call tpass 
        // else call authentication service via credentialservice sending code sent from tpaas
        if (code === undefined) {
          window.location.href = this.tpassUrl;
        }
        else {
          const product = new Product();

          product.consumerKey = environment.consumerKey;
          product.consumerSecret = environment.consumerSecret;
          product.redirectUrl = redirectUrl;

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
  const selectedCustomer = e.value;
   //TODO: call the customer facade to set selected customer
   //else save off the customerid for the next call we need to 
   //get features for customer customer/{customerid}/features
  //feature object contains sku you use for requesting license.
}
   
  ngOnDestroy() {
    if (this.subscriptionAuthService) {
      this.subscriptionAuthService.unsubscribe();
    }
  }
}
