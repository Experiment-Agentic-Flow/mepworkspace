import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ApiMessagesService } from './api-messages.service';

@Injectable()
export class ApiMessagesInterceptor implements HttpInterceptor {
  private readonly apiMessagesService = inject(ApiMessagesService);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      tap((event) => {
        if (!(event instanceof HttpResponse)) {
          return;
        }

        const message = this.apiMessagesService.fromHttpSuccess(event, request);
        if (message) {
          this.apiMessagesService.publish(message);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        const message = this.apiMessagesService.fromHttpError(error, request);
        if (message) {
          this.apiMessagesService.publish(message);
        }

        return throwError(() => error);
      })
    );
  }
}
