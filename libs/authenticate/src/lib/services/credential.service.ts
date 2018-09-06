import { environment } from '../environments/environment';
import {  Product } from './../model/credentials.model';
import { ToastService } from './toast.service';
import { Injectable } from '@angular/core';
import { Observable, throwError, Subscription } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Entity } from '../+state/user.reducer';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';
import * as fromUserActions from '../+state/user.actions';
//import { environment } from '@env/environment';
import { map, filter, switchMap, catchError } from 'rxjs/operators';
 
@Injectable({
  providedIn: 'root'
})
export class CredentialService {
  
  subscriptionAuthService: Subscription;
  constructor(private http: HttpClient,
    private toastService: ToastService,
    private router: Router,
    private store: Store<fromApp.AppState>) { }
   

  //TODO: put in environment file
  private acccessUri = environment.authenicationURI;

  // public loginAuth(credentials: Credentials): Observable<Entity> {
  //   return this.http.post<Entity>(this.acccessUri + '/authentication', credentials,
  //     { headers: new HttpHeaders }).pipe(map(response => {
  //       this.store.dispatch(new fromUserActions.SetToken(response));
  //       this.toastService.success('User ' + credentials.username + ' is Authenticated');
  //       return response;
  //     })).pipe(
  //       catchError(err => {
  //         this.toastService.error('User ' + credentials.username + ' is not Authenticated');
  //         console.log('headers eror:' + err);
  //         return throwError(err);
  //       }));
  // }

  // devnote: https://services.trimbleplatform.com/authentications/swagger/
  public loginAuthViaTpass(code: string, product: Product): any {
    return this.http.post<Entity>(this.acccessUri + '/authentication/' + code, product,
    { headers: new HttpHeaders }).pipe(map(response => {
     // this.store.dispatch(new fromUserActions.SetToken(response));
      this.toastService.success('User is Authenticated');
      return response;
    })).pipe(
      catchError(err => {
        this.toastService.error('User is not Authenticated');
        console.log('headers eror:' + err);
        return throwError(err);
      }));
  }

  // placeholder for requesting a license when license server is done.
  // todo verify parameters
  private requestLicense(tenant: string, userId: string, licenseKey: string) {
    //for now just return
    return 'license';

    //uncomment
    // const body = {
    //     tenant: tenant,
    //     userId: userId,
    //     licenseKey: licenseKey
    // };

    // return this.http.post(
    //     //replace with real url
    //     this.licenseUri + "/license", body, 
    //     { headers: new HttpHeaders() }).catch(e => Observable.of({ failure: e }));;
  }

  public logout() {
    //this.toastService.info('User is Signing Out');
    this.store.dispatch(new fromUserActions.Logout());
   
  }

}
