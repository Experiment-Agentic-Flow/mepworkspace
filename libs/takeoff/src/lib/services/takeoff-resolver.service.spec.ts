import { TestBed } from '@angular/core/testing';

import { TakeoffResolverService } from './takeoff-resolver.service';

xdescribe('TakeoffResolverService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: TakeoffResolverService = TestBed.get(TakeoffResolverService);
    expect(service).toBeTruthy();
  });
});
