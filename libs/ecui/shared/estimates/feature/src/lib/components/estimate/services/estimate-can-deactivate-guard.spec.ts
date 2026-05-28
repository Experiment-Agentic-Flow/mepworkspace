import { EventEmitter } from '@angular/core';
import { EstimateCanDeactivateGuard } from './estimate-can-deactivate-guard';
import { EstimateComponent } from '../estimate.component';

describe('EstimateCanDeactivateGuard', () => {
  let subject: EstimateCanDeactivateGuard;
  let mockComponent: jasmine.SpyObj<EstimateComponent>;

  beforeEach(() => {
    subject = new EstimateCanDeactivateGuard();
    mockComponent = jasmine.createSpyObj<EstimateComponent>('EstimateComponent', ['canDeactivate']);
  });

  describe('canDeactivate', () => {
    it('should return true when component canDeactivate returns true', () => {
      mockComponent.canDeactivate.and.returnValue(true);

      const result = subject.canDeactivate(mockComponent, undefined, undefined);

      expect(result).toBeTrue();
      expect(mockComponent.canDeactivate).toHaveBeenCalledTimes(1);
      expect(mockComponent.canDeactivate).toHaveBeenCalledWith();
    });

    it('should return EventEmitter when component canDeactivate returns an EventEmitter', () => {
      const emitter = new EventEmitter<boolean>();
      mockComponent.canDeactivate.and.returnValue(emitter);

      const result = subject.canDeactivate(mockComponent, undefined, undefined);

      expect(result).toBe(emitter);
      expect(mockComponent.canDeactivate).toHaveBeenCalledTimes(1);
      expect(mockComponent.canDeactivate).toHaveBeenCalledWith();
    });
  });
});
