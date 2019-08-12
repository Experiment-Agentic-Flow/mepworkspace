import { Injectable, InjectionToken, Injector } from '@angular/core';
import { HttpClient, HttpInterceptor, HttpBackend } from '@angular/common/http';
import { LuckinshttphandlerService } from '../handler/luckinshttphandler.service';

export const HTTP_LUCKINS_INTERCEPTORS = new InjectionToken<HttpInterceptor[]>('HTTP_LUCKINS_INTERCEPTORS');

@Injectable({
  providedIn: 'root'
})
export class LuckinshttpclientService  extends HttpClient {

  constructor(backend: HttpBackend, injector: Injector) {
    super(new LuckinshttphandlerService(backend, injector, HTTP_LUCKINS_INTERCEPTORS));
  }
}
