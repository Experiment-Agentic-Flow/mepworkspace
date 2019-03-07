import { TestBed } from '@angular/core/testing';

import { SystemsetupResolveService } from './systemsetup-resolve.service';

xdescribe('SystemsetupResolveService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SystemsetupResolveService = TestBed.get(SystemsetupResolveService);
    expect(service).toBeTruthy();
  });
});
