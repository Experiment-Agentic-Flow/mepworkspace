import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { EstimatesFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable, combineLatest, of } from 'rxjs';
import { take, map } from 'rxjs/operators';

@Injectable()
export class PhysicalDrawingsGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade, private router: Router, private licenseFacade: LicenseFacade) { }

    canActivate(): Observable<boolean> {

     return combineLatest([this.estimatesFacade.selectedEstimatePhysicalDrawings$, this.licenseFacade.featurePhysicalDrawings$]).pipe(
        map(([physicalDrawings, featurePhysicalDrawings]) => {
          if(physicalDrawings.length > 0 && featurePhysicalDrawings === true) {
            this.router.navigate(['ticksheet']);
            return false;
          }
          else{
            return true;
          }
      }));
    }
}