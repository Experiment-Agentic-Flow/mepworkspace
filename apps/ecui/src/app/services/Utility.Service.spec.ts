import { TestBed } from '@angular/core/testing';

import { UtilityService } from './Utility.Service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UtilityService);
  });

  describe('service creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
      service.setSignOut(true);
    });
  });

  describe('setSignOut', () => {
    it('should emit true on signOut$ when called with true', () => {
      let emittedValue: boolean | undefined;
      service.signOut$.subscribe((value) => (emittedValue = value));

      service.setSignOut(true);

      expect(emittedValue).toBe(true);
    });

    it('should emit false on signOut$ when called with false', () => {
      let emittedValue: boolean | undefined;
      service.signOut$.subscribe((value) => (emittedValue = value));

      service.setSignOut(false);

      expect(emittedValue).toBe(false);
    });

    it('should emit the latest value when called multiple times', () => {
      const emittedValues: (boolean | undefined)[] = [];
      service.signOut$.subscribe((value) => emittedValues.push(value));

      service.setSignOut(true);
      service.setSignOut(false);
      service.setSignOut(true);

      expect(emittedValues).toContain(true);
      expect(emittedValues).toContain(false);
      expect(emittedValues[emittedValues.length - 1]).toBe(true);
    });
  });

  describe('signOut$', () => {
    it('should replay the last emitted value when a new subscriber subscribes', () => {
      service.setSignOut(true);

      let latestValue: boolean | undefined;
      service.signOut$.subscribe((value) => (latestValue = value));

      expect(latestValue).toBe(true);
    });
  });
});
