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
    this.token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2MzIyMDc3MDIsIm5iZiI6MTYzMjIwNDEwMiwiaWF0IjoxNjMyMjA0MTAyLCJqdGkiOiIzMDY5NWYyZGFhYzA0ZmRiYmJhM2Y4NzNlMGU3OWViNyIsImp3dF92ZXIiOjIsInN1YiI6ImFiNTNiMmVlLTBjZTMtNGVmNS1iNDlhLTZjMjk5ODgzZTBmZCIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2MzIyMDQwOTksImF6cCI6IjE3NWQ2MDYwLWJkOWYtNGE2MC1hZTUxLWYwMGJhYTFjNzUzNyIsImF1ZCI6WyIxNzVkNjA2MC1iZDlmLTRhNjAtYWU1MS1mMDBiYWExYzc1MzciXSwic2NvcGUiOiJtZXBfaGN1aV9kZXYifQ.IGkp1VXyRnEvk2In9_-Dj2072q16JvuFIC8hraTXzBkpoYz9rzpJwYPGQctRqRTgLUBW9rs0c2yS9ojrjN4H2j7EJHXI6NMfCm74Z_pwaEJTMkp3M99tMG7y9NCdDi0VPn_eNvQxLD3UiGO9a-nDMLz3iW1Ws5W-rleP1PfUOP5Yq3tM2ae9a9UpbBcVo9AFXDyzc62kmxsKN4PuV0asl6WYF_SxvzifaZjf1VONpyLhMtEJiusMMvyNpRWyEJ9TFjqB9zoCMUe59cnNZR-Ins-sqvw0GR6y72phUbRpFM-LY7LNrGZbJ8ZDI4uu1kvRsZipkgcSXnrWpkuXvoSFzA";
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
