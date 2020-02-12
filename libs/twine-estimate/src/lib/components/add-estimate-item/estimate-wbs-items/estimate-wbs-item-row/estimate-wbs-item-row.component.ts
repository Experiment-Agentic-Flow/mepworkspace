import { Component, OnInit, Input } from '@angular/core';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { Key } from 'wijmo/wijmo';
import { addEstimateItem } from '../../add-estimate-item';

@Component({
  selector: 'hcworkspace-estimate-wbs-item-row',
  templateUrl: './estimate-wbs-item-row.component.html',
  styleUrls: ['./estimate-wbs-item-row.component.scss']
})
export class EstimateWbsItemRowComponent implements OnInit {

  wbs: EditingWbsRow;

  @Input('wbs') set setWbs(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
    }
  }

  @Input() wbsHierarchies: any;

  wbsHierarchyNameFocusByClick: boolean = false;

  constructor() { }

  ngOnInit() {
  }

  rowClicked() {
    if (this.wbs.levelNo === this.wbsHierarchies.length) {
      addEstimateItem.wbsItem.next(this.wbs.wbs.id);
    }
  }

  onExpandOrCollapseClick() {
    this.wbs.isExpanded = !this.wbs.isExpanded;
  }

  onKeyPressWbsRowControl(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.onExpandOrCollapseClick();
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo + 1;
    return indexLevelNo * 6;
  }
}
