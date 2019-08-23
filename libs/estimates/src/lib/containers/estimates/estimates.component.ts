import { Component } from '@angular/core';
import { EstimatesFacade, AuthFacade } from '@hcworkspace/persist';
import { map, filter, switchMapTo, take } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent {
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$),
    map((estimates) => 
    estimates && estimates.length > 0
    )
  );

  loggingOut$: Observable<boolean> = this.authFacade.isAuthenticated$;

  constructor(private estimatesFacade: EstimatesFacade, private authFacade: AuthFacade) {
  }
}
