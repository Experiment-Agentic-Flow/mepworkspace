import { Component, OnInit, Input } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import 'rxjs/add/operator/map';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent implements OnInit {
  @Input() wbsHierarchies;
  public wbs: EditingWbsRow;
  @Input('wbs') set setLevel(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
      this.wbs.onExpandOrCollapse = this.onExpandOrCollapse.bind(this);
    }
  }
  @Input() parentWbses: EditingWbsRow[];
  @Input() allWbses:EditingWbsRow[];
  @Input() showSettingsPanel: boolean = false;

  // wbs type table data
  moreMenuItems: DropdownItem[] = [];
  deleteText: string = '';
  childContainerClass: string = 'collapse';

  constructor() { }

  ngOnInit() {
  }

  onExpandOrCollapse(isAutomatic: boolean, focusLevel?: EditingWbsRow) {
    if (this.wbs.isExpanded && !isAutomatic) {
      if (this.childrenHasError(this.wbs)) return;
    }

    this.wbs.isExpanded = !this.wbs.isExpanded;
    this.childContainerClass = 'collapsing';

    setTimeout(() => {
      this.childContainerClass = `collapse ${this.wbs.isExpanded ? 'show' : ''}`;

      if (focusLevel) {
        setTimeout(() => {
          focusLevel.codeInput.input.nativeElement.focus();
        })
      }
    });
  }

  childrenHasError(level: EditingWbsRow): boolean {
    if (level.children != null && level.children.length > 0) {
      for (let childLevel of level.children) {
        if (childLevel.wbsHasError || this.childrenHasError(childLevel)) {
          return true;
        }
      }
    }

    return false;
  }
}
