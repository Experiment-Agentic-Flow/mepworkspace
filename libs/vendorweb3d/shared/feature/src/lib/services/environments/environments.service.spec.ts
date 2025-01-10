import { TestBed } from '@angular/core/testing';
import { EnvironmentsService } from './environments.service';
import { GuestTermsService } from '../guest-terms/guest-terms.service';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

describe('EnvironmentsService', () => {
  let service: EnvironmentsService;

  describe('when PLATFORM_ENV is not prod', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [GuestTermsService, { provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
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
        providers: [GuestTermsService, { provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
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
