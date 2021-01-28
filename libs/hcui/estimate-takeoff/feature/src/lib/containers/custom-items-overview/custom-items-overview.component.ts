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
    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      if (featureWBS && estimateLineItem.wbsNodes[0].id == null) {
        //when the tag entered doesn't not exists, the tag will be created (new node) firstly, followed by the post to EstimateLineItem service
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
    });
  }
}
