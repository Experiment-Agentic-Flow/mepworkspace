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
    this.token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2MzIyMjgxODcsIm5iZiI6MTYzMjIyNDU4NywiaWF0IjoxNjMyMjI0NTg3LCJqdGkiOiIwMjRjNjQwZmQwY2Q0ZGU4OGIyYjIxMjE5NWIyMDMxOCIsImp3dF92ZXIiOjIsInN1YiI6ImFiNTNiMmVlLTBjZTMtNGVmNS1iNDlhLTZjMjk5ODgzZTBmZCIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2MzIyMTEzNzQsImF6cCI6IjE3NWQ2MDYwLWJkOWYtNGE2MC1hZTUxLWYwMGJhYTFjNzUzNyIsImF1ZCI6WyIxNzVkNjA2MC1iZDlmLTRhNjAtYWU1MS1mMDBiYWExYzc1MzciXSwic2NvcGUiOiJtZXBfaGN1aV9kZXYifQ.Pzc3GFm9Oj5HhFhglqjixtAqBvU4mhnsxMy_RfTikzW3SswLYAc4SELNfHN06iw8jyDi9JhayW_y-ISf8HnIo_a1A4KBYkEXjBej2Gfy044Yu8r9phmcxoegawCpGpDeAqZUEilG3qpTBfvTeVw2aZDvEXow9m7I-dRAU1G_K0vQ8CUtibmPquTMl351DEKc-lwXbu8VkvYl2N71uDhgdgjF9TNQDSwjGsO8HP5hbLwLeLkP2_dPlG-PpPNcXmzCzOCaI2VUsnMr4o7HIcFSi7z5LRgRVF0cxBUumiWLmEf7tvwUctBpxIpJm_11ETsQND2_m5PF-F_HPg126jbWFg";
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
