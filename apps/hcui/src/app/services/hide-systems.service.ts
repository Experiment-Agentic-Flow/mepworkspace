import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class HideSystemsService {
  constructor(private estimatesFacade: EstimatesFacade) {}

  checkHideSystems(): Observable<boolean> {
    return this.estimatesFacade.selectedEstimate$.pipe(
      filter(selectedEstimate => !!selectedEstimate),
      map((selectedEstimate) => {
        // Show systems only if estimate is north american mechanical and not a V2 estimate
        const isMechanicalNA = ['US','CA'].includes(selectedEstimate.region) && selectedEstimate.industry === DiscriminatorIndustry.Mechanical;
        const isOldVersion = !selectedEstimate.version || selectedEstimate.version === 1;
        if ( isMechanicalNA && isOldVersion ) {
          return false;
        }
        return true;
      })
    );
  }
}
