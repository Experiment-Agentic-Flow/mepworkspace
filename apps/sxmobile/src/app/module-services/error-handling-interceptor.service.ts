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
import { CustomToastControlService } from '@hcworkspace/sxmobile/shared/feature';
import { CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlingInterceptorService implements HttpInterceptor {
  constructor(private readonly customToastControlService: CustomToastControlService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<HttpSentEvent>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorMessage = 'Connection request failed';
        const warningMessage = 'Oops. Some issue occurred';
        const isRefreshRequest = request.url.includes('authentication/refresh');
        const isAssetsRequest = request.url.includes('assets');
        const isConnected = navigator.onLine;

        if (!isAssetsRequest && !isRefreshRequest && !isConnected) {
          this.customToastControlService.showToast({
            message: errorMessage,
            customType: CustomToastTypesEnum.CustomError,
            duration: 7000,
            showCloseButton: true,
            height: 42,
            width: 218,
          });
        }

        if (!this.isSkipped(request, error) && isConnected) {
          this.customToastControlService.showToast({
            message: warningMessage,
            customType: CustomToastTypesEnum.CustomWarning,
            duration: 7000,
            showCloseButton: true,
            height: 42,
            width: 225,
          });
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
      /\/licenses\/v\d+\/account(\?|\/|$)/.test(request.url) &&
      ['GET'].includes(request.method.toUpperCase()) &&
      error.status === 404
    ) {
      result = true;
    }

    return result;
  }
}
