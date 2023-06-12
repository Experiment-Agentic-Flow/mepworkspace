import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
//import { ElectricalDomainConfig } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { Observable, throwError } from "rxjs";
import { ElectricalDomainAuthService } from "./auth.services";


//@Injectable()

// export class TokenInterceptor implements HttpInterceptor{

//     /**
//      *
//      */
//     constructor(public mepFacade: MepAuthenticateFacade) {
       
//     }
//     intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//         this.mepFacade.token$.subscribe( (data) => )
//         req = req.clone({
//             setHeaders: {
//               Authorization: `Bearer ${this.mepFacade.getToken()}`
//             }
//           });
//           return next.handle(req);
//     }


// }


@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {
  constructor(private readonly authService:ElectricalDomainAuthService) {
  }

//bearerToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2ODE3MjM1NDMsIm5iZiI6MTY4MTcxOTk0MywiaWF0IjoxNjgxNzE5OTQzLCJqdGkiOiI2OGVkYjAyYTlkYTA0OWI0OTAxMDczOTY0ZGI4MDU3YyIsImp3dF92ZXIiOjIsInN1YiI6IjlhMGFhZjg0LTFhZjYtNGU2OC1iZTczLWQzOGU0ZjYwZmEzZiIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2ODE0ODc1NTUsImF6cCI6ImU2MzgzZGNkLWJiZWYtNDM5Yy1hMTM3LWNmOTIxOTE4ZDIwYyIsImF1ZCI6WyJlNjM4M2RjZC1iYmVmLTQzOWMtYTEzNy1jZjkyMTkxOGQyMGMiXSwic2NvcGUiOiJMaWNlbnNlTWFuYWdlbWVudFBvcnRhbC1TdGciLCJkYXRhX3JlZ2lvbiI6InVzIn0.gJ9jJvuJlsvCdEa2tn172jznBZtuieP6flod3YdcCt3Djq4XWUxSKx_JqxUGRn-mLYLhBqgfvcFnWN3Ep5WMH-NoZMegcHDFJCdpgu_vgmHlkI76k9S6dVlaxmbUgnlZWkmMaYc6yyc2vrKxb52_2JogxJddDJDsTz6iFyxuBAWosDnxJyTm2uxqUPL_4kekGtu372Pl2xdZI_TjZ4OcU7N4wTLmn0xYYxEohCdNyR4GpFIey52VOvqEPAnjGQAvNcCGgigABfseR5HNFZLkslZsB7ktbGkt2YIVQgEsShMvKvs2NmWr2sR736VOMPIvn2qSpJfSfHsjWyvfSh1FFA'
//BEARER_TOKEN = 'Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2ODE3Mjc1NDYsIm5iZiI6MTY4MTcyMzk0NiwiaWF0IjoxNjgxNzIzOTQ2LCJqdGkiOiIzNWQ3YWI4ZjE5ODU0NzdiOGU5YTNlNTBmNjNlNjM0MyIsImp3dF92ZXIiOjIsInN1YiI6IjlhMGFhZjg0LTFhZjYtNGU2OC1iZTczLWQzOGU0ZjYwZmEzZiIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2ODE0ODc1NTUsImF6cCI6ImU2MzgzZGNkLWJiZWYtNDM5Yy1hMTM3LWNmOTIxOTE4ZDIwYyIsImF1ZCI6WyJlNjM4M2RjZC1iYmVmLTQzOWMtYTEzNy1jZjkyMTkxOGQyMGMiXSwic2NvcGUiOiJMaWNlbnNlTWFuYWdlbWVudFBvcnRhbC1TdGciLCJkYXRhX3JlZ2lvbiI6InVzIn0.kn9K-S5pu89k32nqaSlCiHBa_1VkvBJ6gBw68_BWW5SUo5TQbC_OSQUKV_SYlyOsIPpHPmliUwfoQwHOdj9DtU6Gcfzx0NbjsWeKc4qjc8v0KX_XmsFEDYiP7w_v3fDiz50Zkvt8hgSb9AweHIK8MwmPZ0lCAHxHiO4_ul9Ei7cIHaIF1JaMkLJ38GmOfIMIHSKuxRKiZgx8V1WqpyFeGMTLXCZl6VeXkGA5pAUiUieC0364xdKBbfVRqudAU3VDapL01qfCzahf42oVE5xBbJS2Fw1p9QQLpW2LWnEHrvyMTkK8ANzfHPZZJniAUQT-DXKiGWeGBPHvcd_vp-atvQ';

token = this.authService.getAccessToken();

//header = {"Authorization" : this.BEARER_TOKEN};
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Incoming request', req);
    if(this.token !== null){
    const authreq = req.clone({
        setHeaders: { 'Authorization' : `Bearer ${this.token}` }
      });
console.log('Outgoing request', authreq);
return next.handle(authreq);
    } 
    else {
    return next.handle(req);
    }
  }
}
