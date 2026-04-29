import { EstimateCanDeactivateGuard } from './estimate-can-deactivate-guard';
import { EstimateComponent } from '../estimate.component';

class MyComponent {
  canDeactivate() {
    return true;
  }
}

describe('EstimateCanDeactivateGuard', () => {
  describe('canDeactivate', () => {
    it('should return the component canDeactivate result when invoked', () => {
      const comp = new MyComponent();
      const subject = new EstimateCanDeactivateGuard();
      expect(subject.canDeactivate(comp as EstimateComponent, undefined, undefined)).toBeTruthy();
    });
  });
});
