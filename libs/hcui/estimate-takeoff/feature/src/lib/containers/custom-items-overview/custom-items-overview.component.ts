import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { filter, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  alive = true;
  constructor(private stateService: StateService) {}

  ngOnInit() {}

  onFormSubmit(estimateLineItem: EstimateLineItem) {
    if (estimateLineItem.wbsNodes[0].nodeId == '') {
      this.stateService.triggerWbsNodeCreation(estimateLineItem.wbsNodes[0].nodeName);

      this.stateService.wbsCreatedNode
        .pipe(
          takeWhile(() => this.alive),
          filter((createdNode) => createdNode != null)
        )
        .subscribe((node) => {
          estimateLineItem.wbsNodes = [node];
          this.stateService.addEstimateLineItem(estimateLineItem);
        });
    } else {
      this.stateService.addEstimateLineItem(estimateLineItem);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
