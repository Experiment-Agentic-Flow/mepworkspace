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

      it('Can Activate: should return false, when selected estimate has physical drawings and user has the physical Drawings Feature Flag', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
        licenseFacade.featurePhysicalDrawings$ = of(true);

        const subject = TestBed.get(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(false)
      });

      it('Can Activate: should navigate to ticksheet, when selected estimate has physical drawings and user has the physical Drawings Feature Flag', async () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>['physical Drawing 1']);
        
        const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
        licenseFacade.featurePhysicalDrawings$ = of(true);

        const router = TestBed.get(Router);
        const routerSpy = spyOn(router, 'navigate');

        const subject = TestBed.get(PhysicalDrawingsGuard);
        subject.canActivate().subscribe(() => {
          expect(routerSpy).toHaveBeenCalledWith(['ticksheet']);
        });
      });

      it('should return true, when estimate has no physical drawings and user has the physical Drawings Feature Flag', () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>[]);
        
        const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
        licenseFacade.featurePhysicalDrawings$ = of(true);

        const subject = TestBed.get(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(true)
      });

      it('should return true, when estimate has physical drawings but user doesnt have the physical drawings feature flag', () => {
        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimatePhysicalDrawings$ = of(<any>[]);
        
        const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
        licenseFacade.featurePhysicalDrawings$ = of(false);

        const subject = TestBed.get(PhysicalDrawingsGuard);

        const emissions = [];
        subject.canActivate().subscribe(v => emissions.push(v));

        expect(emissions[0]).toEqual(true);
    });

  });
});