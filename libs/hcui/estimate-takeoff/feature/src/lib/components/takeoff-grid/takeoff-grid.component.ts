import { takeWhile } from 'rxjs/operators';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Component, OnDestroy } from '@angular/core';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-grid',
  templateUrl: './takeoff-grid.component.html',
  styleUrls: ['./takeoff-grid.component.scss']
})
export class TakeoffGridComponent implements OnDestroy {
  currentViewType: ContentViewType;
  isAlive = true;

  constructor(stateService: StateService) {
    stateService.contentViewType$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(viewType => (this.currentViewType = viewType));
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  get viewType() {
    return ContentViewType;
  }
}
