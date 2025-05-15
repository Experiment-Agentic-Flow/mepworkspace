import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, NEVER, Observable, of } from 'rxjs';
import { jobsResolver } from './jobs-resolver';

describe('jobsResolver', () => {
  let estimatesFacade: EstimatesFacade;
  let stylesFacade: StylesFacade;
  let layersFacade: LayersFacade;
  let drawingsFacade: DrawingsFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      nextEstimate$: of(undefined),
      selectedEstimate$: NEVER,
    });
    spyOnAllFunctions(estimatesFacade);

    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);

    layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);

    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacade },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: LayersFacade, useFactory: () => layersFacade },
        { provide: Router, useFactory: () => router },
      ],
    });
  });

  describe('when next estimate is not set', () => {
    it('should just return true', async () => {
      estimatesFacade.nextEstimate$ = of(undefined);
      const subject = await TestBed.runInInjectionContext(() =>
        firstValueFrom(jobsResolver(undefined, undefined) as Observable<boolean>)
      );
      expect(subject).toBe(true);
      expect(estimatesFacade.selectNextEstimate).not.toHaveBeenCalled();
    });
  });

  describe('when next estimate was set', () => {
    it('should select next estimate and navigate to drawings', async () => {
      const estimate = {
        id: 'test-jobId ',
        customerId: 'test-customerId',
        name: 'estimate-name',
      } as EstimateWithCustomerId;

      estimatesFacade.nextEstimate$ = of(estimate);
      const selectedEstimate$ = new BehaviorSubject<Estimate>(null);
      estimatesFacade.selectedEstimate$ = selectedEstimate$;
      (estimatesFacade.selectNextEstimate as jest.Mock).mockImplementation(() => {
        selectedEstimate$.next(estimate);
      });

      const subject = await TestBed.runInInjectionContext(() =>
        firstValueFrom(jobsResolver(undefined, undefined) as Observable<boolean>)
      );
      expect(subject).toBe(true);
      expect(estimatesFacade.selectNextEstimate).toHaveBeenCalled();
      expect(estimatesFacade.loadAllEstimatesInfo).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['drawings']);
    });
  });

  it('should reset the selected style to default', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(stylesFacade.resetActiveStyle).toHaveBeenCalled();
  });

  it('should clear the job styles', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(stylesFacade.clearJobStyles).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith('name', 'asc');
  });

  it('should reset the selected layer to default', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(layersFacade.resetActiveLayer).toHaveBeenCalled();
  });
});
