import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// TODO:  This EstimateWbsItemContainerComponent component is not really named correctly.
//        It does not deal with "Estimate" WbsItems.
//        It is used to present a vertical panel with a hierarchical list of WbsItems and allows
//        the user to click one.  It can be used anywhere we need to this functionality.
//        Should rename these things correctly some day.   Maybe BrowseForWbsItemComponent and
//        instead of <twineworkspace-add-estimate-item>, maybe <browse-for-wbs-item>

@Component({
  selector: 'twineworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateWbsItemContainerComponent implements OnInit {
  @Input() leafWbsHierarchyId: string;
  @Input() wbsItems: BrowserListWbsItem[];
  @Input() disabled = false;
  @Output() wbsItemClicked = new EventEmitter<BrowserListWbsItem>();
  @Output() wbsItemDoubleClicked = new EventEmitter<BrowserListWbsItem>();

  constructor() {}

  ngOnInit() {}

  wbsItemChildClicked(child: BrowserListWbsItem) {
    if (!this.disabled) {
      this.wbsItemClicked.emit(child);
    }
  }

  wbsItemChildDoubleClicked(child: BrowserListWbsItem) {
    if (!this.disabled) {
      this.wbsItemDoubleClicked.emit(child);
    }
  }
}
