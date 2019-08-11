import { HTTP_LUCKINS_INTERCEPTORS } from './../httpclient/luckinshttpclient.service';
import { LuckinshttphandlerService } from './luckinshttphandler.service';
import { of } from 'rxjs';

describe('LuckinshttphandlerService', () => {
  let service: LuckinshttphandlerService;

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

  beforeEach(() => (service = new LuckinshttphandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS)));

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
