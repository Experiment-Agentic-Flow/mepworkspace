import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class PhysicalDrawingsGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade, private router: Router) { }

    canActivate(): Observable<boolean> {
     return this.estimatesFacade.selectedEstimatePhysicalDrawings$.pipe(
        map(physicalDrawings => {
          if(physicalDrawings.length > 0) {
            this.router.navigate(['ticksheet']);
            return false;
          }
          else{
            return true;
          }
      }));
    }
}