import { Injectable } from '@angular/core';
import {InjectionToken, Injector} from '@angular/core';
import {HttpBackend, HttpEvent, HttpInterceptor, HttpHandler, HttpRequest} from '@angular/common/http';
import { Observable } from 'rxjs';
import { LuckinshttpinterceptorhandlerService } from './luckinshttpinterceptorhandler.service';

@Injectable({
  providedIn: 'root'
})
export class LuckinshttphandlerService  implements HttpHandler {

  private chain: HttpHandler | null = null;

  constructor(private backend: HttpBackend, private injector: Injector, private interceptors: InjectionToken<HttpInterceptor[]>) { }

  handle(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    if (this.chain === null) {
      const interceptors = this.injector.get(this.interceptors, []);
      this.chain = interceptors.reduceRight(
        (next, interceptor) => new LuckinshttpinterceptorhandlerService(next, interceptor), this.backend);
    }
    return this.chain.handle(req);
  }
}
