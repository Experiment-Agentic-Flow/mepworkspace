import { Component, OnInit, Input } from '@angular/core';
import { AddEstimateWbsItem } from '@hcworkspace/ecui/estimates/data-access';

@Component({
  selector: 'twineworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss']
})
export class EstimateWbsItemContainerComponent implements OnInit {

  @Input() leafWbsHierarchyId: string;
  @Input() wbses: AddEstimateWbsItem;
  constructor() { }

  ngOnInit() {
  }
}
