import { EstimateCanDeactivateGuard } from './estimate-can-deactivate-guard';
import { EstimateComponent } from '../estimate.component';

class MyComponent {
    canDeactivate() { return true;}
}

describe('EstimateCanDeactivateGuard', () => {
    it('canDeactivate', () => {
        let comp = new MyComponent();
        let subject = new EstimateCanDeactivateGuard();
        expect(subject.canDeactivate(comp as EstimateComponent, undefined, undefined)).toBeTruthy();
    });
});