import { TestBed } from '@angular/core/testing';
import { EnvironmentsService } from './environments.service';
import { GuestTermsService } from '../guest-terms/guest-terms.service';
import { PLATFORM_ENV } from '@hcworkspace/vendorweb3d/shared/env-token';

describe('EnvironmentsService', () => {
  let service: EnvironmentsService;

  describe('when PLATFORM_ENV is not prod', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [GuestTermsService, { provide: PLATFORM_ENV, useValue: 'dev' }],
      });
      service = TestBed.inject(EnvironmentsService);
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should be isNotProduction true', () => {
      expect(service.isNotProduction()).toBeTruthy();
    });
  });

  describe('when PLATFORM_ENV is prod', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [GuestTermsService, { provide: PLATFORM_ENV, useValue: 'prod' }],
      });
      service = TestBed.inject(EnvironmentsService);
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should be isNotProduction false', () => {
      expect(service.isNotProduction()).toBeFalsy();
    });
  });
});
