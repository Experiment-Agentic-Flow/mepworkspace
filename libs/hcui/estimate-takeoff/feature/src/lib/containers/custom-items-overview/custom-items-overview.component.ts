import { Component, OnInit } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { filter, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit {
  constructor(private stateService: StateService) {}

  ngOnInit() {}

  onCustomItemFormSubmit(estimateLineItem: EstimateLineItem) {
    if (estimateLineItem.wbsNodes[0].nodeId == null) {
      this.stateService.prepareWbsNodeCreation(estimateLineItem.wbsNodes[0].nodeName);

      this.stateService.wbsLastCreatedNode$
        .pipe(
          filter((createdNode) => createdNode != null),
          take(1)
        )
        .subscribe((createdNode) => {
          estimateLineItem.wbsNodes = [createdNode];
          this.stateService.addEstimateLineItem(estimateLineItem);
        });
    } else {
      this.stateService.addEstimateLineItem(estimateLineItem);
    }
  }
}
