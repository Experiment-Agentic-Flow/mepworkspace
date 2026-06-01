import { TestBed } from '@angular/core/testing';
import { SharedEstimateService } from './shared-estimate.service';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';

describe('SharedEstimateService', () => {
  let subject: SharedEstimateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    subject = TestBed.inject(SharedEstimateService);
  });

  describe('general', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: SharedEstimateService = TestBed.inject(SharedEstimateService);
      expect(service).toBeTruthy();
      service.setEstimate(undefined);
      //service.setEstimates([]);
      service.selectEstimate('1');
      service.updateEstimateName('1', 'name');
    });
  });

  describe('sharedEstimate$', () => {
    it('should emit undefined as the initial value', () => {
      let emitted: Estimate | undefined;
      subject.sharedEstimate$.subscribe(value => (emitted = value));
      expect(emitted).toBeUndefined();
    });

    it('should emit the estimate when setEstimate is called with a value', () => {
      const estimate = { id: 'e1', name: 'Estimate 1' } as unknown as Estimate;
      let emitted: Estimate | undefined;
      subject.sharedEstimate$.subscribe(value => (emitted = value));

      subject.setEstimate(estimate);

      expect(emitted).toBe(estimate);
    });

    it('should emit undefined when setEstimate is called with undefined', () => {
      const estimate = { id: 'e1', name: 'Estimate 1' } as unknown as Estimate;
      subject.setEstimate(estimate);

      let emitted: Estimate | undefined;
      subject.sharedEstimate$.subscribe(value => (emitted = value));
      subject.setEstimate(undefined);

      expect(emitted).toBeUndefined();
    });

    it('should emit the latest estimate when called multiple times', () => {
      const first = { id: 'e1', name: 'First' } as unknown as Estimate;
      const second = { id: 'e2', name: 'Second' } as unknown as Estimate;
      const emitted: Estimate[] = [];
      subject.sharedEstimate$.subscribe(value => emitted.push(value));

      subject.setEstimate(first);
      subject.setEstimate(second);

      expect(emitted).toEqual([undefined, first, second]);
    });
  });

  describe('selectedEstimateId$', () => {
    it('should emit undefined as the initial value', () => {
      let emitted: string | undefined;
      subject.selectedEstimateId$.subscribe(value => (emitted = value));
      expect(emitted).toBeUndefined();
    });

    it('should emit the id when selectEstimate is called', () => {
      let emitted: string | undefined;
      subject.selectedEstimateId$.subscribe(value => (emitted = value));

      subject.selectEstimate('estimate-42');

      expect(emitted).toBe('estimate-42');
    });

    it('should emit the latest id when selectEstimate is called multiple times', () => {
      const emitted: (string | undefined)[] = [];
      subject.selectedEstimateId$.subscribe(value => emitted.push(value));

      subject.selectEstimate('id-1');
      subject.selectEstimate('id-2');

      expect(emitted).toEqual([undefined, 'id-1', 'id-2']);
    });
  });

  describe('estimateName$', () => {
    it('should emit undefined as the initial value', () => {
      let emitted: { id: string; name: string } | undefined;
      subject.estimateName$.subscribe(value => (emitted = value));
      expect(emitted).toBeUndefined();
    });

    it('should emit id and name when updateEstimateName is called', () => {
      let emitted: { id: string; name: string } | undefined;
      subject.estimateName$.subscribe(value => (emitted = value));

      subject.updateEstimateName('e1', 'My Estimate');

      expect(emitted).toEqual({ id: 'e1', name: 'My Estimate' });
    });

    it('should emit the latest name when updateEstimateName is called multiple times', () => {
      const emitted: ({ id: string; name: string } | undefined)[] = [];
      subject.estimateName$.subscribe(value => emitted.push(value));

      subject.updateEstimateName('e1', 'Old Name');
      subject.updateEstimateName('e1', 'New Name');

      expect(emitted).toEqual([
        undefined,
        { id: 'e1', name: 'Old Name' },
        { id: 'e1', name: 'New Name' },
      ]);
    });
  });
});
