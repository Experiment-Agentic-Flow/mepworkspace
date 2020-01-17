import { TestBed, inject } from '@angular/core/testing';
import { EstimatesFacade, LicenseFacade } from '@hcworkspace/persist';
import { PhysicalDrawingsGuard } from './physical.drawings.guard';
import {  of } from 'rxjs';
import { Router } from '@angular/router';


describe('Physical Drawings Guard', () => {

  const router: Router = <any>{
    navigate() { }
  };

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [
              PhysicalDrawingsGuard,
                { provide: EstimatesFacade, useValue: {} },
                { provide: Router, useFactory: () => router },
                { provide: LicenseFacade, useValue: {}}                
            ]
        });
    });
    
    describe('Physical Drawings Guard', () => {

      it('should return false, when the selected estimate has physical drawings', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const subject = TestBed.get(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(false)
      });

      it('should return true, when the selected estimate has no physical drawings', () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>[]);
        
        const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
        licenseFacade.featurePhysicalDrawings$ = of(true);

        const subject = TestBed.get(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(true)
      });

      it('should navigate to ticksheet, when selected estimate has physical drawings', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const router = TestBed.get(Router);
        const routerSpy = spyOn(router, 'navigate');

        const subject = TestBed.get(PhysicalDrawingsGuard);
        subject.canActivate().subscribe(() => {
          expect(routerSpy).toHaveBeenCalledWith(['ticksheet']);
        });
      });
  });
});