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
  @ViewChild('fieldListDropdownPanel', { static: false })
  set setFieldListDropdownPanel(value: FieldListDropdownComponent) {
    if (this.editingViewSortInfo) {
      this.editingViewSortInfo.fieldComboBox = value;
    }
  }

  @Input('editingViewSortInfo') set setEditingViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.editingViewSortInfo = value;
    }
  }

  @Input('allEditingViewSortInfo') set setAllEditingViewSortInfo(value: EditingViewSortInfo[]) {
    if (value) {
      this.allEditingViewSortInfo = value;
      //get the already selected Items to disable
      this.disabledMembers = value.filter(x => !x.isNewSortRow).map(entry => entry.viewSortInfo.fieldName);
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.editingViewSortInfo.divSortGroupRow = value;
    }
  }

  @Output() onEditingViewSortInfoUpdate = new EventEmitter<EditingViewSortInfo>();

  public displayCategory: DisplayCategory[] = [];
  public allSortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  editingViewSortInfo: EditingViewSortInfo;
  allEditingViewSortInfo: EditingViewSortInfo[];
  disabledMembers: string[];

  constructor(public viewStatePreMep: ViewState) {}

  ngOnInit() {
    this.displayCategory = this.viewStatePreMep.insertColumnManager.displayCategories;
  }

  onFieldSelection(selectedField: FieldDetails) {
    if (!this.isDisabled) {
      if (this.editingViewSortInfo.isNewSortRow) {
        this.editingViewSortInfo.isCreateSave = true;
        this.editingViewSortInfo.isRowSelected = true;
        this.editingViewSortInfo.id = Guid.create().toString();
        let selectedFieldData: FieldInfo;
        selectedFieldData = this.displayCategory
          .find(x => x.categoryName == selectedField.headerName)
          .members.find(x => x.fieldDisplayName == selectedField.displayName);
        this.generateGroupSortInfoFromFieldInfo(selectedFieldData);
        this.restrictFocusOut();
        // Delay it a bit or it'll cause trouble for restrictFocusOut
        setTimeout(() => {
          let elem = document.getElementById('expandCollapseIcon-' + this.editingViewSortInfo.name);
          if (elem) elem.focus();
        });
      }
    }
  }

  get allsortData(): SortData[] {
    if (this.allSortData) {
      return this.allSortData;
    } else {
      return [];
    }
  }

  get isDisabled(): boolean {
    if (this.editingViewSortInfo.isNewSortRow) {
      return this.editingViewSortInfo.isCreateSave;
    }
  }
  get isEditable(): boolean {
    return this.editingViewSortInfo.isNewSortRow;
  }

  expandOrCollapseRowInfo() {
    if (!this.isDisabled) {
      this.editingViewSortInfo.isExpanded = !this.editingViewSortInfo.isExpanded;

      setTimeout(() => {
        let divSortGroupRow = this.editingViewSortInfo.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  onExpandorCollapseRowInfoKeypress(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  toggleGroupingInfo() {
    this.editingViewSortInfo.grouping = !this.editingViewSortInfo.grouping;
    this.editingViewSortInfo.viewSortInfo.grouping = this.editingViewSortInfo.grouping
      ? GroupMode.HeadTotals
      : GroupMode.None;
    //the default sort of twine views doesn't contain any info about group by header description. So added below If condition
    if (
      this.editingViewSortInfo.viewSortInfo.groupHeadDescripOrName == null ||
      this.editingViewSortInfo.viewSortInfo.groupHeadDescripOrName == undefined
    ) {
      this.assignGroupHeaderDescDetails(this.editingViewSortInfo.viewSortInfo);
    }
    this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
    this.restrictFocusOut();
    setTimeout(() => {
      const elem = document.getElementById('toggleGroupingSwitch-' + this.editingViewSortInfo.name);
      if (elem) elem.focus();
    });
  }

  onToggleGroupKeyup(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleGroupingInfo();
    }
  }

  toggleSortDirection(element: HTMLElement) {
    if (
      (element.id == 'sortAscending-' + this.editingViewSortInfo.name && this.editingViewSortInfo.descending) ||
      (element.id == 'sortDescending-' + this.editingViewSortInfo.name && !this.editingViewSortInfo.descending)
    ) {
      this.editingViewSortInfo.descending = !this.editingViewSortInfo.descending;
      this.editingViewSortInfo.viewSortInfo.descending = this.editingViewSortInfo.descending;
      this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
      this.restrictFocusOut();
      setTimeout(() => {
        let id = this.editingViewSortInfo.descending
          ? 'sortDescending-' + this.editingViewSortInfo.name
          : 'sortAscending-' + this.editingViewSortInfo.name;
        const elem = document.getElementById(id);
        if (elem) elem.focus();
      });
    }
  }

  //the Sort and Grouping information in the form of ViewSortInfo is constructed in the below function, which will be passed to grid.
  private generateGroupSortInfoFromFieldInfo(selectedFieldData: FieldInfo) {
    this.assignGroupHeaderDescDetails(selectedFieldData);
    this.editingViewSortInfo.viewSortInfo.descending = this.editingViewSortInfo.descending;
    this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
  }

  assignGroupHeaderDescDetails(selectedFieldData: FieldInfo | ViewSortInfo) {
    this.editingViewSortInfo.viewSortInfo = ViewSortOrGroup.createGroupOrSortHeadingTotals(
      selectedFieldData,
      this.editingViewSortInfo.grouping
    );
  }

  // Keep side panel open
  restrictFocusOut() {
    //commented below line because it affects dropdown down arrow. it was not working as expected so added this function on item select.
    //event.stopPropagation();
    // Focus on this so that clicking outside the panel will close it
    const elem = document.getElementById('addNewSortButton');
    if (elem) elem.focus();
  }
}
