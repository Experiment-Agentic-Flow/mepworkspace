import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-estimate-wbs-item-row',
  templateUrl: './estimate-wbs-item-row.component.html',
  styleUrls: ['./estimate-wbs-item-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateWbsItemRowComponent implements OnInit {
  wbs: BrowserListWbsItem;
  backgroundColor: string;
  hovered = false;
  focused = false;

  @Input() leafWbsHierarchyId: string;
  @Input('wbsItem') set setWbs(value: BrowserListWbsItem) {
    if (value != undefined) {
      this.wbs = value;
      this.backgroundColor = this.getBackgroundColor(this.wbs.levelNumber);
    }
  }
  @Input() disabled = false;
  @Output() wbsItemClicked = new EventEmitter<BrowserListWbsItem>();
  @Output() wbsItemDoubleClicked = new EventEmitter<BrowserListWbsItem>();

  constructor() {}

  ngOnInit() {}

  rowClicked() {
    if (this.disabled) {
      return;
    }

    if (this.wbs.wbsTypeId === this.leafWbsHierarchyId || this.wbs.isUnassignedWbsItem) {
      this.wbsItemClicked.emit(this.wbs);
    }
  }

  rowDoubleClicked() {
    if (this.disabled) {
      return;
    }

    if (this.wbs.wbsTypeId === this.leafWbsHierarchyId || this.wbs.isUnassignedWbsItem) {
      this.wbsItemDoubleClicked.emit(this.wbs);
    }
  }

  onKeyupRowClicked(event: KeyboardEvent) {
    if (this.disabled) {
      return;
    }

    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.rowClicked();
    }
  }

  onExpandOrCollapseClick() {
    if (this.disabled) {
      return;
    }

    this.wbs.isExpanded = !this.wbs.isExpanded;
  }

  onKeyPressWbsRowControl(event: KeyboardEvent) {
    if (this.disabled) {
      return;
    }

    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (this.disabled) {
      return;
    }
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.onExpandOrCollapseClick();
    }
  }

  getRowBackroundColor() {
    if (this.wbs && this.wbs.isSelected) {
      return '#BCD5E7';
    } else if (this.focused || this.hovered) {
      return '#CFE1EE';
    }
  }

  getRowPadding(wbs: BrowserListWbsItem): number {
    const levelIndex = wbs ? wbs.levelNumber - 1 : 0;
    return levelIndex * 5;
  }

  getBackgroundColor(levelNumber: number): string {
    switch (levelNumber) {
      case 1:
        return '#E0E0E0';
      case 2:
        return '#E5E5E5';
      case 3:
        return '#E8E8E8';
      case 4:
        return '#F0F0F0';
      case 5:
        return '#F5F5F5';
      case 6:
        return '#F8F8F8';
      case 7:
        return '#FBFAFA';
    }
  }
}
