import { TestBed, inject } from '@angular/core/testing';

import { SystemsResolverService } from './picklisteditor-resolve.service';

xdescribe('PicklisteditorResolve.ServiceService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SystemsResolverService]
    });
  });

  it('should be created', inject([SystemsResolverService], (service: SystemsResolverService) => {
    expect(service).toBeTruthy();
  }));
});
