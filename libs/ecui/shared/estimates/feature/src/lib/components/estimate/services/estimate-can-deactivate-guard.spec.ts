import { EventEmitter } from '@angular/core';
import { EstimateCanDeactivateGuard } from './estimate-can-deactivate-guard';
import { EstimateComponent } from '../estimate.component';

describe('EstimateCanDeactivateGuard', () => {
  let subject: EstimateCanDeactivateGuard;
  let mockComponent: jest.Mocked<EstimateComponent>;

  beforeEach(() => {
    subject = new EstimateCanDeactivateGuard();
    mockComponent = { canDeactivate: jest.fn() } as jest.Mocked<EstimateComponent>;
  });

  describe('canDeactivate', () => {
    it('should return true when component canDeactivate returns true', () => {
      mockComponent.canDeactivate.mockReturnValue(true);

      const result = subject.canDeactivate(mockComponent, undefined, undefined);

      expect(result).toBe(true);
      expect(mockComponent.canDeactivate).toHaveBeenCalledTimes(1);
      expect(mockComponent.canDeactivate).toHaveBeenCalledWith();
    });

    it('should return EventEmitter when component canDeactivate returns an EventEmitter', () => {
      const emitter = new EventEmitter<boolean>();
      mockComponent.canDeactivate.mockReturnValue(emitter);

      const result = subject.canDeactivate(mockComponent, undefined, undefined);

      expect(result).toBe(emitter);
      expect(mockComponent.canDeactivate).toHaveBeenCalledTimes(1);
      expect(mockComponent.canDeactivate).toHaveBeenCalledWith();
    });
  });
});
