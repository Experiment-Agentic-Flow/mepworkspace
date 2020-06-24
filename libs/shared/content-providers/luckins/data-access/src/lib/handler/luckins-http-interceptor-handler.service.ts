import { HttpHandler, HttpInterceptor, HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

export class LuckinsHttpInterceptorHandlerService  implements HttpHandler {
  constructor(private next: HttpHandler, private interceptor: HttpInterceptor) {}

  handle(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    console.log("Luckins interceptor handler intercept");
    return this.interceptor.intercept(req, this.next);
  }
}
