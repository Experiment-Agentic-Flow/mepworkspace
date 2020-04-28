import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TwineHttpInterceptService implements HttpInterceptor {

  constructor(private router: Router, private logsFacade: LogsFacade) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    let finalRequest = request;

    finalRequest = request.clone({
      setHeaders: {
        'X-Application': 'TWINE'
      },
    });

    return next.handle(finalRequest).pipe(

      catchError(err => {
        let errorMessage = '';
        if (err.error instanceof ErrorEvent) {
          // client-side error
          errorMessage = `Error: ${err.error.message}`;
        } else {
          // server-side error
          errorMessage = `Error Code: ${err.status}\nMessage: ${err.message}`;
        }

        this.logsFacade.saveLog(errorMessage, 'error');

        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.router.navigate(['login']);
        }
        return throwError(err);
      })
    )
  }
}
