import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MockDataInterceptService implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;

    if (request.url.indexOf('dev-topaz.mepdevelopment.net/distributors') >= 0) {
      // Replace with URL to Angular In-memory Web API - remove once real endpoint is available
      finalRequest = request.clone({ url: 'api/distributors/' });
    }

    return next.handle(finalRequest);
  }
}
