import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/estimates/data-access';

@Component({
  selector: 'twineworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss'],
  standalone: false
})
export class EstimateWbsItemContainerComponent implements OnInit {

  @Input() leafWbsHierarchyId: string;
  @Input() wbsItems: BrowserListWbsItem;
  @Output() wbsItemClicked = new EventEmitter<BrowserListWbsItem>(); 
  
  constructor() { }

  ngOnInit() {
  }

  wbsItemChildClicked(child: BrowserListWbsItem) {
    this.wbsItemClicked.emit(child);
  }
}
