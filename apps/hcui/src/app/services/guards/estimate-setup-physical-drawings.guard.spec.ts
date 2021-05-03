import { TestBed, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { PhysicalDrawingsGuard } from './physical.drawings.guard';
import {  of } from 'rxjs';
import { Router } from '@angular/router';
import { EstimateSetupPhysicalDrawingGuard } from './estimate-setup-physical-drawings.guard';


describe('Estimate Setup Physical Drawings Guard', () => {

  const router: Router = <any>{
    navigate() { }
  };

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [
              EstimateSetupPhysicalDrawingGuard,
              { provide: EstimatesFacade, useValue: {} },
              { provide: Router, useFactory: () => router },
              { provide: LicenseFacade, useValue: {}}                
            ]
        });
    });
    
    describe('Estimate Setup Physical Drawings Guard', () => {

      it('should return false, when the selected estimate has physical drawings', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const subject = TestBed.inject(EstimateSetupPhysicalDrawingGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(false)
      });

      it('should return true, when the selected estimate has no physical drawings', () => {
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>[]);
        
        const subject = TestBed.inject(EstimateSetupPhysicalDrawingGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(true)
      });

      it('should navigate to schedule items tab when the selected estimate has physical drawings', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');

        const subject = TestBed.inject(EstimateSetupPhysicalDrawingGuard);
        subject.canActivate().subscribe(() => {
          expect(routerSpy).toHaveBeenCalledWith(['estimate-setup/scheduleitems']);
        });
      });
  });
});