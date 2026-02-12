import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpSentEvent,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiErrors, DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlingInterceptorService implements HttpInterceptor {
  private readonly sharedDataAccessFacade = inject(DataAccessFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<HttpSentEvent>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const generalMsg = error.error?.title;
        const errorData = error?.error?.errors;
        if (errorData && typeof errorData === 'object') {
          const apiErrors: ApiErrors = {
            title: generalMsg,
            errors: errorData,
          };
          this.sharedDataAccessFacade.apiErrors.set(apiErrors);
        } else {
          const message = generalMsg || this.translocoService.translate('errors.general', {
            statusCode: error.status,
            statusText: error.statusText
          });
          this.toastService.error(message, undefined, 5000);
        }

        return throwError(() => error);
      })
    );
  }
}
