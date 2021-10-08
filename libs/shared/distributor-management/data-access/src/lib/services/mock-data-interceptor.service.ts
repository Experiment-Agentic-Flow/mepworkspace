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
    const distributorUrl = 'dev-topaz.mepdevelopment.net/distributors';
    const index = request.url.indexOf(distributorUrl);
    if (index >= 0) {
      // Replace with URL to Angular In-memory Web API - remove once real endpoint is available
      const replaceUrl = 'api/distributors' + request.url.slice(index + distributorUrl.length);
      finalRequest = request.clone({ url: replaceUrl });
    }

    return next.handle(finalRequest);
  }
}
