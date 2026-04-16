import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';
const AUTH_CALLBACK_ENDPOINT_PATH = '/authentications/v3/authentication/';

@Injectable()
export class AuthCallbackErrorInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: unknown) => {
        const httpError = error as HttpErrorResponse;

        if (httpError?.status === 401 && typeof req.url === 'string' && req.url.includes(AUTH_CALLBACK_ENDPOINT_PATH)) {
          sessionStorage.setItem(AUTH_CALLBACK_ERROR_FLAG, 'true');
        }

        return throwError(() => error);
      })
    );
  }
}
