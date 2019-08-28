import { LuckinsHttpClientService } from './luckins-http-client.service';
import { of } from 'rxjs';

describe('LuckinshttpclientService', () => {
  let service: LuckinsHttpClientService;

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

  beforeEach(() => (service = new LuckinsHttpClientService(httpbackend, injector)));

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

});
