import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { PhysicalDrawingsGuard } from './physical.drawings.guard';

describe('Physical Drawings Guard', () => {
  const router: Router = <any>{
    navigate() {},
  };

  const estimatesFacadeStub = MockService(EstimatesFacade, {
    selectedEstimate$: EMPTY,
    selectedEstimatePhysicalDrawings$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PhysicalDrawingsGuard,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useValue: {} },
      ],
    });
  });

  describe('Physical Drawings Guard', () => {
    [{ version: 1 }, { version: undefined }, { version: null }].forEach((testcase) => {
      it('should return false, when the selected estimate has physical drawings and version is 1 or undefined', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        estimatesFacade.selectedEstimate$ = of(<Estimate>{ version: testcase.version });

        const subject = TestBed.inject(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe((v) => emissions.push(v));

        expect(emissions[0]).toEqual(false);
      });
    });

    it('should return true, when the selected estimate has no physical drawings', () => {
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>[]);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{});

      const subject = TestBed.inject(PhysicalDrawingsGuard);

      const emissions = [];
      subject.canActivate().subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });

    it('should return true, when the selected estimate has physical drawings but is a v2 estimate', () => {
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{ version: 2 });

      const subject = TestBed.inject(PhysicalDrawingsGuard);

      const emissions = [];
      subject.canActivate().subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });

    it('should navigate to ticksheet, when selected estimate has physical drawings', () => {
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{ id: 'Estimate-id-1' });

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const subject = TestBed.inject(PhysicalDrawingsGuard);
      subject.canActivate().subscribe(
        () => {},
        () => {}
      );

      expect(routerSpy).toHaveBeenCalledWith(['ticksheet']);
    });
  });
});
