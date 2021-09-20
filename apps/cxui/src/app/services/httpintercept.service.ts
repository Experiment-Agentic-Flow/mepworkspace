import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
//import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptService implements HttpInterceptor {
  private token: string;

  constructor(
    //private mepAuthenticateFacade: MepAuthenticateFacade,
    //private logsFacade: LogsFacade,
    //private translocoService: TranslocoService
  ) {
    // this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
    //   this.token = data;
    // });
    this.token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2MzIxNDUzOTksIm5iZiI6MTYzMjE0MTc5OSwiaWF0IjoxNjMyMTQxNzk5LCJqdGkiOiIxMDU5NDc2NWY1YTE0YmYxYWJmNWE5MmM1ZGVhZGZiYSIsImp3dF92ZXIiOjIsInN1YiI6ImFiNTNiMmVlLTBjZTMtNGVmNS1iNDlhLTZjMjk5ODgzZTBmZCIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2MzIxMTg2ODksImF6cCI6IjE3NWQ2MDYwLWJkOWYtNGE2MC1hZTUxLWYwMGJhYTFjNzUzNyIsImF1ZCI6WyIxNzVkNjA2MC1iZDlmLTRhNjAtYWU1MS1mMDBiYWExYzc1MzciXSwic2NvcGUiOiJtZXBfaGN1aV9kZXYifQ.XoHM7Y9_aRZNbswr8t2ey4tnXhkKKbbXBwa1IlBosi1W_VR6Adn9JoBPJHdPWb7jw2EvpBgDM9OUbbhPcd_HIn75tzlioIwMpvgK01X9BFCfU4WqclQnXRfgWyZm9JAwZ1I7kA-hSrnCAg8vgEimcMHivJecZJPsIP70iB25fYThIU1P0EdK4_W_x_GPN_jlyA6NboPoFZ6Upex_nHbDOWNtQHWhpmiXxrP0AFrEyRo68UxsiX4lviOnwfODgpk3Hlr1G2vJ7e9shjjqPFwoFAj8qBFaK4MwdcPsGIWNn-CVwC9OEvVPAhje_so0X7Nj4fK5auE6842sveO6njqogQ";
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    const skipIntercept = request.headers?.has("skipIntercept");
    //const currentLang = this.translocoService.getActiveLang();
    const authToken = `Bearer ${this.token}`;

    if(skipIntercept){
      finalRequest = request.clone({ headers: request.headers.delete('skipIntercept','true') });
    }
    else if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: authToken,
          //'Accept-Language': currentLang,
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError((err) => {
        if (!(err instanceof HttpErrorResponse && err.status === 401)) {
          if (!request.headers || !request.headers.has('No-Toast-On-Error')) {
            //this.logsFacade.saveLog(err.message, 'error');
          }
        }
        return throwError(err);
      })
    );
  }
}
