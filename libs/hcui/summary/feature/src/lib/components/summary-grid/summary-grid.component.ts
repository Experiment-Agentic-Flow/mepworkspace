import { Component, OnDestroy } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss']
})
export class SummaryGridComponent implements OnDestroy {
  currentViewType: ContentViewType;
  isAlive = true;

  constructor(stateService: StateService) {
    stateService.contentViewType$.pipe(
      takeWhile(() => this.isAlive)
    ).subscribe(viewType => this.currentViewType = viewType);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  get viewType() { 
    return ContentViewType 
  }
}
