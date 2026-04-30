import { TestBed } from '@angular/core/testing';

import { UtilityService } from './Utility.Service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UtilityService);
  });

  describe('service creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
      service.setSignOut(true);
    });
  });
});
