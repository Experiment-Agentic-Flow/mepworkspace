import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { JobsResolverService } from './jobs-resolver.service';

describe('JobsResolverService', () => {
  let subject: JobsResolverService;
  let estimatesFacade: EstimatesFacade;
  let stylesFacadeStub: StylesFacade;
  let layersFacadeStub: LayersFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      nextEstimate$: NEVER,
    });
    spyOnAllFunctions(estimatesFacade);

    stylesFacadeStub = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacadeStub);

    layersFacadeStub = MockService(LayersFacade);
    spyOnAllFunctions(layersFacadeStub);

    drawingsFacadeStub = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacadeStub);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      providers: [
        JobsResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: Router, useFactory: () => router },
      ],
    });

    subject = TestBed.inject(JobsResolverService);
  });

  describe('when next estimate is not set', () => {
    it('should just return true', () => {
      estimatesFacade.nextEstimate$ = hot('a', { a: undefined });

      expect(subject.resolve()).toBeObservable(hot('(a|)', { a: true }));
      expect(estimatesFacade.selectNextEstimate).not.toHaveBeenCalled();
    });
  });

  describe('when next estimate was set', () => {
    it('should select next estimate and navigate to drawings', () => {
      const estimate = {
        id: 'test-jobId ',
        customerId: 'test-customerId',
        name: 'estimate-name',
      } as EstimateWithCustomerId;

      estimatesFacade.nextEstimate$ = hot('a', { a: estimate });
      const selectedEstimate$ = new BehaviorSubject<Estimate>(null);
      estimatesFacade.selectedEstimate$ = selectedEstimate$;
      (estimatesFacade.selectNextEstimate as jest.Mock).mockImplementation(() => {
        selectedEstimate$.next(estimate);
      });

      const expected$ = hot('a', { a: true });
      expect(subject.resolve()).toSatisfyOnFlush(() => {
        expect(subject.resolve()).toBeObservable(expected$);
        expect(estimatesFacade.selectNextEstimate).toHaveBeenCalled();
        expect(estimatesFacade.loadAllEstimatesInfo).not.toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['drawings']);
      });
    });
  });

  it('should reset the selected style to default', () => {
    subject.resolve();
    expect(stylesFacadeStub.resetActiveStyle).toHaveBeenCalled();
  });

  it('should clear the job styles', () => {
    subject.resolve();
    expect(stylesFacadeStub.clearJobStyles).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    subject.resolve();
    expect(drawingsFacadeStub.sortDrawings).toHaveBeenCalled();
  });

  it('should reset the selected layer to default', () => {
    subject.resolve();
    expect(layersFacadeStub.resetActiveLayer).toHaveBeenCalled();
  });

  it('should call clear drawings', () => {
    subject.resolve();
    expect(drawingsFacadeStub.clearDrawings).toHaveBeenCalled();
  });
});
