import { Injectable, InjectionToken, Injector } from '@angular/core';
import { HttpClient, HttpInterceptor, HttpBackend } from '@angular/common/http';
import { CustomHttpHandlerService } from '../handler/customhttphandlerservice';

export const HTTP_LUCKINS_INTERCEPTORS = new InjectionToken<HttpInterceptor[]>('HTTP_LUCKINS_INTERCEPTORS');

@Injectable({
  providedIn: 'root'
})
export class HttpClientService extends HttpClient {

  constructor(backend: HttpBackend, injector: Injector) {
    super(new CustomHttpHandlerService(backend, injector, HTTP_LUCKINS_INTERCEPTORS));
  }
}
