import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { AuthFacade } from '../../+state/authenticate/auth.facade';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
  private token: string;

  constructor(private authFacade: AuthFacade, private translocoService: TranslocoService) {
    this.authFacade.token$.pipe(
    ).subscribe(data => {
      this.token = data;
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    let skipLicense = false;

    if (request.headers != null) {
      skipLicense = request.headers.has("skipLicense");
    }

    const currentLang = this.translocoService.getActiveLang();

    if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          'Authorization': this.token,
          'Accept-Language': currentLang
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError(err => {
        if (!(err instanceof HttpErrorResponse && err.status === 401)) {
        }
        return throwError(err);
      })
    )
  }
}
