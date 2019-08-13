import { LuckinsHttpInterceptorHandlerService } from './luckins-http-interceptor-handler.service';
import { LuckinsHttpHandlerService } from './luckins-http-handler.service';
import { of } from 'rxjs';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from '../httpclient/luckins-http-client.service';
import { LuckinsHttpInterceptService } from '../interceptors/luckins-http-intercept.service';

describe('LuckinshttpinterceptorhandlerService', () => {
  let service: LuckinsHttpInterceptorHandlerService;
  let http: LuckinsHttpClientService;

  const httpbackend = <any>{
    handle() {
      return of();
    }
  };
  const injector = <any>{
    get() {
      return of();
    }
  };
  beforeEach(() => {
      (service = new LuckinsHttpInterceptorHandlerService(
        new LuckinsHttpHandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS),
        new LuckinsHttpInterceptService()
      )),
      (http = new LuckinsHttpClientService(httpbackend, injector));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
