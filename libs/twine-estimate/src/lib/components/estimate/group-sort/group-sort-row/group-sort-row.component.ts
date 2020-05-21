import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { BsComboBoxComponent } from "@hcworkspace/twine-libraries";
import { EditingViewSortInfo } from '../editing-group-sort-model';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {

  @Input('viewSortInfo') set setViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.sortRow = value;
    }
  }

  @Input('allViewSortInfo') set setAllViewSortInfo(value: EditingViewSortInfo[]) {
    if (value) {
      this.allSortRow = value;
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.sortRow.divSortGroupRow = value;
    }
  }
  
  @ViewChild('comboboxField', { static: false })
  set setComboboxField(value: BsComboBoxComponent) {
    if (this.sortRow) {
      this.sortRow.fieldComboBox = value;
    }
  }

  @Input() isNewSortRow : boolean = false;
  @Input() isExpandedRow : boolean = false;

  sortRow: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];

  constructor() { }

  ngOnInit() {
  }

  toggleExpandSort() {
    this.isExpandedRow = !this.isExpandedRow;
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandSort();
    }
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  saveChanges() {
    if (!this.isDisabled) {
      if (this.sortRow.isNewSortRow) {
        this.sortRow.isCreateSave = true;
      }     
    }
  }

  get isDisabled(): boolean {
    if (this.sortRow.isNewSortRow) {
      return this.sortRow.isCreateSave;
    }
  }

  toggleExpandUnit() {
    if (!this.isDisabled) {
      this.sortRow.isExpanded = !this.sortRow.isExpanded;

      if (this.sortRow.isExpanded) {
        this.allSortRow.forEach(sortRow => {
          sortRow.isExpanded = sortRow.viewSortInfo.fieldName === this.sortRow.viewSortInfo.fieldName;
        });

        setTimeout(() => {
          let divSortGroupRow = this.sortRow.divSortGroupRow;
          if (divSortGroupRow) {
            divSortGroupRow.scrollIntoView();
          }
        }, 0);
      }
    }
  }

  onKeyupExpandOrCollapse1(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandUnit();
    }
  }

  onKeypressExpandOrCollapse1(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  // onExpandOrCollapseClick() {
  //   if (!this.isDisabled) {
  //     if (EditingWbsRow.errorId === '' || !this.childrenHasError(this.wbs)) {
  //       this.wbs.isExpanded = !this.wbs.isExpanded;
  //       if (this.wbs.isExpanded) {
  //         setTimeout(() => {
  //           if (this.wbsRowItem) {
  //             let divWbsRow = this.wbsRowItem.nativeElement as HTMLElement;
  //             if (divWbsRow) {
  //               divWbsRow.scrollIntoView();
  //             }
  //           }
  //         }, 0);
  //       }
  //     }
  //   }
  // }

  // onKeyupExpandOrCollapse(event: KeyboardEvent) {
  //   if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
  //     this.onExpandOrCollapseClick();
  //   }
  // }
}
