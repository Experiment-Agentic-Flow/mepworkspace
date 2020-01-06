import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class EstimateSetupPhysicalDrawingGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade, private router: Router) { 
    }

    canActivate(): Observable<boolean> {
      console.log("EstimateSetup Physical drawing guard");
     return this.estimatesFacade.selectedEstimatePhysicalDrawings$.pipe(
        map(physicalDrawings => {
          if(physicalDrawings.length > 0) {
            console.log("taking me to schedule items");
            this.router.navigate(['estimate-setup/scheduleitems']);
            return false;
          }
          else{
            return true;
          }
      }));
    }
}