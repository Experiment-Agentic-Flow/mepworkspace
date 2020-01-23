import { Injectable, InjectionToken, Injector, Optional, Inject } from '@angular/core';
import { HttpClient, HttpInterceptor, HttpBackend } from '@angular/common/http';
import { LuckinsHttpHandlerService } from '../handler/luckins-http-handler.service';
import { LuckinsHttpInterceptorHandlerService } from '../handler/luckins-http-interceptor-handler.service';
import { LuckinsHttpInterceptService } from '../interceptors/luckins-http-intercept.service';

export const HTTP_LUCKINS_INTERCEPTORS = new InjectionToken<HttpInterceptor[]>('HTTP_LUCKINS_INTERCEPTORS');

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService extends HttpClient {
  constructor(
    private backend: HttpBackend,
    private injector: Injector,
    @Optional()
    @Inject(HTTP_LUCKINS_INTERCEPTORS)
    private interceptors: HttpInterceptor[] = []
  ) {
    super(new LuckinsHttpHandlerService(backend, injector, HTTP_LUCKINS_INTERCEPTORS));

    if (this.interceptors.length === 0) {
      // Configure default interceptors that can be disabled here
      this.interceptors = [this.injector.get(LuckinsHttpInterceptService)];
    }
  }

  // Override the original method to wire interceptors when triggering the request.
  request(method?: any, url?: any, options?: any): any {
    const handler = this.interceptors.reduceRight(
      (next, interceptor) => new LuckinsHttpInterceptorHandlerService(next, interceptor),
      this.backend
    );
    return new HttpClient(handler).request(method, url, options);
  }

  disableLuckinsInterceptor(): LuckinsHttpClientService {
    return this.removeInterceptor(LuckinsHttpInterceptService);
  }

  private removeInterceptor(interceptorType: Function): LuckinsHttpClientService {
    return new LuckinsHttpClientService(
      this.backend,
      this.injector,
      this.interceptors.filter(i => !(i instanceof interceptorType))
    );
  }

  private addInterceptor(interceptor: HttpInterceptor): LuckinsHttpClientService {
    return new LuckinsHttpClientService(this.backend, this.injector, this.interceptors.concat([interceptor]));
  }
}
