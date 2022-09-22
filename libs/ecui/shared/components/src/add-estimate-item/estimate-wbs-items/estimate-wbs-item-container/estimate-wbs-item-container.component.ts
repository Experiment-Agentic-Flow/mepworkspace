import { Component, OnInit, Input } from '@angular/core';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/estimates/data-access';

@Component({
  selector: 'twineworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss']
})
export class EstimateWbsItemContainerComponent implements OnInit {

  @Input() leafWbsHierarchyId: string;
  @Input() wbses: BrowserListWbsItem;
  constructor() { }

  ngOnInit() {
  }
}
