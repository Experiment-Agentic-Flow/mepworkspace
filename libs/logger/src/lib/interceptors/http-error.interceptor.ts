import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpResponse,
  HttpErrorResponse
 } from '@angular/common/http';
 import { Observable, throwError } from 'rxjs';
 import { retry, catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { LoggerService } from '../services/logger.service';
import { LogsFacade } from '../+state/logs.facade';

@Injectable({
  providedIn: 'root'
})
 export class HttpErrorInterceptor implements HttpInterceptor {

  constructor(private logsFacade: LogsFacade) {

  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request)
      .pipe(
        retry(1),
        catchError((error: HttpErrorResponse) => {
          let errorMessage = '';
          if (error.error instanceof ErrorEvent) {
            // client-side error
            errorMessage = `Error: ${error.error.message}`;
          } else {
            // server-side error
            errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
          }
          this.logsFacade.saveLog('error', errorMessage);
          return throwError(errorMessage);
        })
      )
  }
 }
