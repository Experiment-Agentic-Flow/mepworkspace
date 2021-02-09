import { TestBed } from '@angular/core/testing';

import { EstimateTakeoffResolverService } from './estimate-takeoff-resolver.service';

describe('EstimateTakeoffResolverService', () => {
  let service: EstimateTakeoffResolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EstimateTakeoffResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
