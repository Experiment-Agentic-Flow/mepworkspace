import { LuckinshttpclientService } from './luckinshttpclient.service';
import { of } from 'rxjs';

describe('LuckinshttpclientService', () => {
  let service: LuckinshttpclientService;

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

  beforeEach(() => (service = new LuckinshttpclientService(httpbackend, injector)));

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

});
