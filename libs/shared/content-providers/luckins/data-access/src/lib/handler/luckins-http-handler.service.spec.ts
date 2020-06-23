import { HTTP_LUCKINS_INTERCEPTORS } from './../httpclient/luckins-http-client.service';
import { LuckinsHttpHandlerService } from './luckins-http-handler.service';
import { of } from 'rxjs';

describe('LuckinshttphandlerService', () => {
  let service: LuckinsHttpHandlerService;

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

  beforeEach(() => (service = new LuckinsHttpHandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS)));

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should call the Luckins interceptor on the first handling of request', () => {
    const luckinsInterceptorMock = { intercept: jasmine.createSpy('intercept')  };
    injector.get = () => [luckinsInterceptorMock];
    service.handle(<any>{});

    expect(luckinsInterceptorMock.intercept).toHaveBeenCalled();
  });

  it('should call the existing Luckins interceptor on subsequent handlings of a request', () => {
    const luckinsInterceptorMock = { intercept: jasmine.createSpy('intercept')  };
    injector.get = jasmine.createSpy('get').and.returnValue([luckinsInterceptorMock]);
    service.handle(<any>{});
    service.handle(<any>{});

    expect(injector.get).toHaveBeenCalledTimes(1);
    expect(luckinsInterceptorMock.intercept).toHaveBeenCalledTimes(2);
  });
});
