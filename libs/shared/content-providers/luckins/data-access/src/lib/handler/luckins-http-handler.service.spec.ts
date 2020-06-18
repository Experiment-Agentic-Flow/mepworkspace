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
});
