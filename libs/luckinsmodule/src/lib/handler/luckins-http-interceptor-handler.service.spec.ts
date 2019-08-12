import { LuckinsHttpInterceptorHandlerService } from './luckinshttpinterceptorhandler.service';
import { LuckinshttphandlerService } from './luckinshttphandler.service';
import { LuckinshttpinterceptService } from '../interceptors/luckinshttpintercept.service';
import { of } from 'rxjs';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from '../httpclient/luckinshttpclient.service';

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
        new LuckinshttphandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS),
        new LuckinshttpinterceptService()
      )),
      (http = new LuckinsHttpClientService(httpbackend, injector));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
