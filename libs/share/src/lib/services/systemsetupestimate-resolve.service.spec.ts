import { TestBed } from '@angular/core/testing';

import { SystemsetupestimateResolveService } from './systemsetupestimate-resolve.service';

xdescribe('SystemsetupestimateResolveService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SystemsetupestimateResolveService = TestBed.get(SystemsetupestimateResolveService);
    expect(service).toBeTruthy();
  });
});
