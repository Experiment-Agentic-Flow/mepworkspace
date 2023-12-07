import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
})
export class AllEstimatesComponent {
  isAuthenticated$: Observable<boolean>;

  constructor(private estimateStateService: StateService) {
    this.isAuthenticated$ = this.estimateStateService.isAuthenticated$;
  }
}
