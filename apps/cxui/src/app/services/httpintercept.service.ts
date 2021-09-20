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
    this.token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2MzIxNTUzMDIsIm5iZiI6MTYzMjE1MTcwMiwiaWF0IjoxNjMyMTUxNzAyLCJqdGkiOiIwYmRkNDk1OWFmZTA0YjhmYTViODI0MjFlNTY1YzA3YyIsImp3dF92ZXIiOjIsInN1YiI6ImFiNTNiMmVlLTBjZTMtNGVmNS1iNDlhLTZjMjk5ODgzZTBmZCIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2MzIxMTg2ODksImF6cCI6IjE3NWQ2MDYwLWJkOWYtNGE2MC1hZTUxLWYwMGJhYTFjNzUzNyIsImF1ZCI6WyIxNzVkNjA2MC1iZDlmLTRhNjAtYWU1MS1mMDBiYWExYzc1MzciXSwic2NvcGUiOiJtZXBfaGN1aV9kZXYifQ.AMOwvVV-_WOefcB76M8w_m28R65qnci-sV3D1ZiBTmk5skn0SAHA5OnqLB0nJct-B-whZGlajWfGM5Iax9-kQMIlsSFnudzFrlgrSf9kg67w8hVuwdJ3STSRmvFLud9LJ7OTGskNlhLLidtDK4r2vuIh7gxop28sfItHdPMUMZNqicoyfVpJvaTTdKL3MrzId6MzaDcVYRqh8gmPFd3qpzpKdZxo-wd5kn3MGE7ItWYGHi95ytGfvYXPPjXdMDEriuUeaHsRuBzeXP4bBqhojmyblADCtXA7fTqwNrShkpo6gLowOuljLqfiLuFYxVKhmf_43kca6wost3oimvsrlw";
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
