import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpSentEvent,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlingInterceptorService implements HttpInterceptor {
  constructor(private readonly toastService: MepToastService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<HttpSentEvent>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorMessage = 'Something went wrong! Please, try again';

        if (!this.isSkipped(request, error)) {
          this.toastService.error(errorMessage, 'api-error-toast-message', 5000);
        }

        return throwError(() => error);
      })
    );
  }

  /**
   * Checks if need to skip error message for a provided error and request
   * @param request - user request
   * @param error - response error
   */
  isSkipped(request: HttpRequest<unknown>, error: HttpErrorResponse): boolean {
    let result = false;

    if (
      /\/licenses\/v3\/account(\?|\/|$)/.test(request.url) &&
      ['GET'].includes(request.method.toUpperCase()) &&
      error.status === 404
    ) {
      result = true;
    }

    if (
      /api64\.ipify\.org(\?|\/|$)/.test(request.url) &&
      ['GET'].includes(request.method.toUpperCase()) &&
      error.status === 0
    ) {
      result = true;
    }

    return result;
  }
}
