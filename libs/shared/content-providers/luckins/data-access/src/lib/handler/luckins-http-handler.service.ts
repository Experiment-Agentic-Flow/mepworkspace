import { Injectable } from '@angular/core';
import {InjectionToken, Injector} from '@angular/core';
import {HttpBackend, HttpEvent, HttpInterceptor, HttpHandler, HttpRequest} from '@angular/common/http';
import { Observable } from 'rxjs';
import { LuckinsHttpInterceptorHandlerService } from './luckins-http-interceptor-handler.service';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpHandlerService  implements HttpHandler {

  private chain: HttpHandler | null = null;

  constructor(private backend: HttpBackend, private injector: Injector, private interceptorToken: InjectionToken<HttpInterceptor[]>) { }

  handle(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    if (this.chain === null) {
      console.log("setting chain");
      const interceptors = this.injector.get(this.interceptorToken, []);
      this.chain = interceptors.reduceRight(
        (next, interceptor) => new LuckinsHttpInterceptorHandlerService(next, interceptor), this.backend);
    }
    console.log("LuckinsHandler: handling request");
    return this.chain.handle(req);
  }
}
