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
    this.token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2MzE4ODY2OTMsIm5iZiI6MTYzMTg4MzA5MywiaWF0IjoxNjMxODgzMDkzLCJqdGkiOiI1Nzc2YzExZTMxN2E0ODFkYmQxYTk4N2U1ZWQwMmExMyIsImp3dF92ZXIiOjIsInN1YiI6ImFiNTNiMmVlLTBjZTMtNGVmNS1iNDlhLTZjMjk5ODgzZTBmZCIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2MzE4Njk4ODMsImF6cCI6IjE3NWQ2MDYwLWJkOWYtNGE2MC1hZTUxLWYwMGJhYTFjNzUzNyIsImF1ZCI6WyIxNzVkNjA2MC1iZDlmLTRhNjAtYWU1MS1mMDBiYWExYzc1MzciXSwic2NvcGUiOiJtZXBfaGN1aV9kZXYifQ.aQd_6nzB3-S1ewNYJsTRP_CM4Dr6uwIt-TvyXt7ewJEO5Ce1ZCCmaeIQkkcQ_xHzwIkHU57uqTOsSavZ4ylzXF3ZwCEILVmxp2KY_LzPuI6elb-sWbFddaeOP_1xRmCXgrSgI31JXuwqZq9nq1huGpEd8PXALgNswcoU4mqqxpXEsheCO1dueCW0ohQTbtemcZjH9rmPPK9i9Qz5px5WYZAhpab4K2QWH6FrJ9sB193IdFNvAKrNaZk6gNn224ZSeyv9F5BEKsB2DEOzuXCNXvbUGtXVuycBMH7Y0hXE72kQBgYD_Vx_mJLM07GwbxQz-yqro9HODeEWsP5uYttQ2g";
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
