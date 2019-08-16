import { Injectable, InjectionToken, Injector } from '@angular/core';
import { HttpClient, HttpInterceptor, HttpBackend } from '@angular/common/http';
import { LuckinsHttpHandlerService } from '../handler/luckins-http-handler.service';

export const HTTP_LUCKINS_INTERCEPTORS = new InjectionToken<HttpInterceptor[]>('HTTP_LUCKINS_INTERCEPTORS');

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService  extends HttpClient {

  constructor(backend: HttpBackend, injector: Injector) {
    super(new LuckinsHttpHandlerService(backend, injector, HTTP_LUCKINS_INTERCEPTORS));
  }
}
