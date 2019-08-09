import { LuckinshttpinterceptorhandlerService } from './luckinshttpinterceptorhandler.service';
import { LuckinshttphandlerService } from './luckinshttphandler.service';
import { LuckinshttpinterceptService } from '../interceptors/luckinshttpintercept.service';
import { of } from 'rxjs';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinshttpclientService } from '../httpclient/luckinshttpclient.service';

describe('LuckinshttpinterceptorhandlerService', () => {
  let service: LuckinshttpinterceptorhandlerService;
  let http: LuckinshttpclientService;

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
      (service = new LuckinshttpinterceptorhandlerService(
        new LuckinshttphandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS),
        new LuckinshttpinterceptService()
      )),
      (http = new LuckinshttpclientService(httpbackend, injector));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
