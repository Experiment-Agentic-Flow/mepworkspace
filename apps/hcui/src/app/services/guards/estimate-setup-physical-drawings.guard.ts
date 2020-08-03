import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class EstimateSetupPhysicalDrawingGuard implements CanActivate {

  constructor(private estimatesFacade: EstimatesFacade, private router: Router) { }

  canActivate(): Observable<boolean> {
    return this.estimatesFacade.selectedEstimatePhysicalDrawings$.pipe(
      map(physicalDrawings => {
        if (physicalDrawings.length > 0) {
          this.router.navigate(['estimate-setup/scheduleitems']);
          return false;
        }
        else {
          return true;
        }
      }));
  }
}