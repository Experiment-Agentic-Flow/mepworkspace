import { Injectable, InjectionToken, Injector, Optional, Inject } from '@angular/core';
import { HttpClient, HttpInterceptor, HttpBackend, HTTP_INTERCEPTORS } from '@angular/common/http';
import { LuckinsHttpHandlerService } from '../handler/luckins-http-handler.service';
import { LuckinsHttpInterceptorHandlerService } from '../handler/luckins-http-interceptor-handler.service';
import { SharedContentProvidersLuckinsDataAccessModule } from '../shared-content-providers-luckins-data-access.module';

export const HTTP_LUCKINS_INTERCEPTORS = new InjectionToken<HttpInterceptor[]>('HTTP_LUCKINS_INTERCEPTORS');

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService extends HttpClient {
  private interceptors = [];
  constructor(
    private backend: HttpBackend,
    injector: Injector,
    @Inject(HTTP_INTERCEPTORS)
    defaultHttpInterceptors: HttpInterceptor[] = [],
    @Inject(HTTP_LUCKINS_INTERCEPTORS)
    luckinsHttpInterceptors: HttpInterceptor[]
  ) {
    super(new LuckinsHttpHandlerService(backend, injector, HTTP_LUCKINS_INTERCEPTORS));
    this.interceptors = [...defaultHttpInterceptors, ...luckinsHttpInterceptors];
  }

  // Override the original method to wire interceptors when triggering the request.
  request(method?: any, url?: any, options?: any): any {
    console.log("luckins client making request")
    const handler = this.interceptors.reduceRight(
      (next, interceptor) => new LuckinsHttpInterceptorHandlerService(next, interceptor), this.backend
    );
    return new HttpClient(handler).request(method, url, options);
  }
}
