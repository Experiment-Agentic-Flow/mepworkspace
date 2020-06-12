import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { FieldInfoSelectionMode, FieldInfoHeaderMode, FieldInfo as FieldDetails } from '@hcworkspace/twine-libraries';
import { ViewState } from '../../spreadsheet/view/ViewState';
import { Guid } from 'guid-typescript';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { EditingViewSortInfo, SortData } from '../group-sort-model';
import { FieldInfo } from '../../spreadsheet/field/FieldInfo';
import { DisplayCategory } from '../../spreadsheet/util/displaycategory';
import { ViewSortOrGroup } from '../../spreadsheet/util/ViewSortOrGroup';
import { FieldListDropdownComponent } from 'libs/twine-libraries/src/lib/common/FieldListDropdownComponent';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {

  @ViewChild('fieldListDropdownComboBoxSortPanel', { static: false })
  set setComboboxField(value: FieldListDropdownComponent) {
    if (this.sortRowInfo) {
      this.sortRowInfo.fieldComboBox = value;
    }
  }

  @Input('viewSortInfo') set setViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.sortRowInfo = value;
    }
  }

  @Input('allViewSortInfo') set setAllViewSortInfo(value: EditingViewSortInfo[]) {
    if (value) {
      this.allSortRow = value;
      //get the already selected Items to disable
      this.disabledMembers = value.filter(x => !x.isNewSortRow).map(entry => entry.viewSortInfo.fieldName);
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.sortRowInfo.divSortGroupRow = value;
    }
  }

  @Output() close = new EventEmitter();
  @Output() selectedViewSortInfo = new EventEmitter<EditingViewSortInfo>();

  public fieldData: DisplayCategory[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  sorts: ViewSortInfo;
  sortRowInfo: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];
  disabledMembers:string[];
  
  constructor(public viewStatePreMep: ViewState) { }

  ngOnInit() {
    this.fieldData = this.viewStatePreMep.insertColumnManager.displayCategories;
  }

  onClose() {
    this.close.emit();
  }

  onSelectedField(selectedField: FieldDetails) {
    if (!this.isDisabled) {
      if (this.sortRowInfo.isNewSortRow) {
        this.sortRowInfo.isCreateSave = true;
        this.sortRowInfo.isRowSelected = true;
        this.sortRowInfo.id = Guid.create().toString()
        let selectedFieldData: FieldInfo;
        selectedFieldData = this.fieldData.find(x => x.categoryName == selectedField.headerName).members.find(x => x.fieldDisplayName == selectedField.displayName);
        this.constructGroupSortInfo(selectedFieldData);

        // Delay it a bit or it'll cause trouble for restrictFocusOut
        setTimeout(() => {
          let elem = document.getElementById("expandCollapseIcon");
          if (elem) elem.focus();
        }, 250);
      }
    }
  }

  get sortDataModel(): SortData[] {
    if (this.sortData) {
      return this.sortData;
    } else {
      return [];
    }
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  get isDisabled(): boolean {
    if (this.sortRowInfo.isNewSortRow) {
      return this.sortRowInfo.isCreateSave;
    }
  }
  get isEditable(): boolean {
    return this.sortRowInfo.isNewSortRow;
  }

  toggleExpandSort() {
    if (!this.isDisabled) {
      this.sortRowInfo.isExpanded = !this.sortRowInfo.isExpanded;

      setTimeout(() => {
        let divSortGroupRow = this.sortRowInfo.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  onKeyupExpandOrCollapse1(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandSort();
    }
  }

  onKeypressExpandOrCollapse1(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  toggleGroup() {
    this.sortRowInfo.grouping = !this.sortRowInfo.grouping;
    this.sortRowInfo.viewSortInfo.grouping = this.sortRowInfo.grouping ? GroupMode.HeadTotals : GroupMode.None;
    document.getElementById("toggleGroupingSwitch-"+this.sortRowInfo.id).focus();
    //the default sort of twine views doesn't contain any info about group by header description. So added below If condition
    if (this.sortRowInfo.viewSortInfo.groupHeadDescripOrName == null || this.sortRowInfo.viewSortInfo.groupHeadDescripOrName == undefined) {
      this.assignGroupHeaderDescDetails(this.sortRowInfo.viewSortInfo);
    }
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  onKeyUpGrouping(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleGroup();
    }
  }

  toggleSortDirection(element :HTMLElement) {
    if ((element.id == "sortAscending" && this.sortRowInfo.descending) || (element.id == "sortDescending" && !this.sortRowInfo.descending)) {
      this.sortRowInfo.descending = !this.sortRowInfo.descending;
      this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
      this.selectedViewSortInfo.emit(this.sortRowInfo);
    }
  }

  //the Sort and Grouping information in the form of ViewSortInfo is constructed in the below function, which will be passed to grid. 
  constructGroupSortInfo(selectedFieldData: FieldInfo) {
    this.assignGroupHeaderDescDetails(selectedFieldData);
    this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  assignGroupHeaderDescDetails(selectedFieldData: FieldInfo | ViewSortInfo){
    this.sortRowInfo.viewSortInfo = ViewSortOrGroup.createGroupOrSortHeadingTotals(selectedFieldData, this.sortRowInfo.grouping);
  }

  // Keep side panel open
  restrictFocusOut(event: FocusEvent) {
    event.stopPropagation();
  }
}
