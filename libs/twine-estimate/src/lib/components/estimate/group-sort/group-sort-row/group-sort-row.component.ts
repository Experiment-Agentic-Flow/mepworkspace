import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Key, DataType } from '@grapecity/wijmo';
import { FieldInfoSelectionMode, FieldInfoHeaderMode } from '../../field-list/field-list.model';
import { ViewState } from '../../spreadsheet/view/ViewState';
import { InsertColumnManager } from '../../insert-column/insert-column.component';
import { Guid } from 'guid-typescript';
import { ViewSortInfo, GroupMode, GroupOverrideDescripOrName } from '../../spreadsheet/view/ViewInfo';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { EditingViewSortInfo, SortData } from '../group-sort-model';
import { FieldPath } from '../../spreadsheet/field/FieldPath';
import { FieldInfo } from '../../spreadsheet/field/FieldInfo';
import { BsHierarchicalComboBoxComponent, HierarchicalItem } from '@hcworkspace/twine-libraries';
import { DisplayCategory } from '../../spreadsheet/util/displaycategory';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {

  @ViewChild('bsHierarchicalComboBoxSortPanel', { static: false })
  set setComboboxField(value: BsHierarchicalComboBoxComponent) {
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
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.sortRowInfo.divSortGroupRow = value;
    }
  }

  @Input() isNewSortRow: boolean = false;
  @Input() isExpandedRow: boolean = false;
  @Output() close = new EventEmitter();
  @Output() selectedViewSortInfo = new EventEmitter<EditingViewSortInfo>();
  @Output() isFocusedSidePanel = new EventEmitter<boolean>();

  public fieldData: DisplayCategory[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  sorts: ViewSortInfo;
  sortRowInfo: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];

  constructor(public viewStatePreMep: ViewState) { }

  ngOnInit() {
    this.init(this.viewStatePreMep.insertColumnManager);
  }

  init(sortInfoManager: InsertColumnManager) {
    this.fieldData = sortInfoManager.displayCategories;
    this.fieldData.forEach(item => {
      let disabled = false;
      let members = [];

      if (item.categoryName == "") {
        item.members.forEach(itemData => {
          disabled = false;
          if (this.allSortRow) {
            var data = this.allSortRow.filter(x => x.viewSortInfo.fieldDisplayName == itemData.fieldDisplayName);
            if (data && data.length > 0) {
              disabled = true;
            }
          }
          this.sortData.push(new SortData(itemData.fieldDisplayName, itemData.iconName, undefined, itemData.memberNameProperty, itemData.memberKeyProperty, disabled));
        });
      }
      else {
        item.members.forEach(itemData => {
          disabled = false;
          var data = this.allSortRow.filter(x => x.viewSortInfo.fieldDisplayName == itemData.fieldDisplayName);
          if (data && data.length > 0) {
            disabled = true;
          }
          members.push({ name: itemData.fieldDisplayName, id: Guid.create().toString(), disabled: disabled });
        });
        this.sortData.push(new SortData(item.categoryName, item.iconName, members, item.memberNameProperty, item.memberKeyProperty))
      }
    });
  }

  onClose() {
    this.close.emit();
  }

  onSelectedField(selectedField: HierarchicalItem) {
    if (!this.isDisabled) {
      if (this.sortRowInfo.isNewSortRow) {
        this.sortRowInfo.isCreateSave = true;
        this.sortRowInfo.isRowSelected = true;
        this.sortRowInfo.id = Guid.create().toString()
        let selectedFieldData: any;
        if (selectedField.key.indexOf('@') > -1) {
          let selectedHeader = this.sortData.find(x => x.id == selectedField.key.split('@')[0]);
          selectedFieldData = this.fieldData.find(x => x.categoryName == selectedHeader.name).members.find(x => x.fieldDisplayName == selectedField.text);
        }
        else {
          selectedFieldData = this.fieldData.find(x => x.categoryName == "").members.find(x => x.fieldDisplayName == selectedField.text)
        }
        this.constructGroupSortInfo(selectedFieldData);
        this.isFocusedSidePanel.emit(true)
        document.getElementById("sortAscending").focus();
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

  get disabledMembers(): string[] {
    return [];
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

      if (this.sortRowInfo.isExpanded) {
        this.allSortRow.forEach(sortRow => {
          sortRow.isExpanded = sortRow.id === this.sortRowInfo.id;
        });

        setTimeout(() => {
          let divSortGroupRow = this.sortRowInfo.divSortGroupRow;
          if (divSortGroupRow) {
            divSortGroupRow.scrollIntoView();
          }
        }, 0);
      }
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
    document.getElementById("toggleGroupingSwitch").focus();
    this.selectedViewSortInfo.emit(this.sortRowInfo);
    this.isFocusedSidePanel.emit(true);
  }

  onKeyUpGrouping(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleGroup();
    }
  }

  toggleSorting() {
    this.sortRowInfo.descending = !this.sortRowInfo.descending;
    this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  constructGroupSortInfo(selectedFieldData: any) {
    let grouping = this.sortRowInfo.grouping ? GroupMode.HeadTotals : GroupMode.None;
    if (selectedFieldData.fieldName.indexOf("wbsItemsByCode.") > -1) {
      let fieldName = selectedFieldData.fieldName.split(".", 2).join(".");
      let groupHeadDescriptionName: GroupOverrideDescripOrName = new GroupOverrideDescripOrName(FieldPath.nameof<EstimateItem>("description"), DataType.String, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", "Unassigned", fieldName)
      this.sortRowInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedFieldData.fieldName, selectedFieldData.fieldDisplayName, selectedFieldData.dataType, grouping, groupHeadDescriptionName, null, null, null);
    }
    else {
      let unassignedTestFieldName = selectedFieldData.dataType == DataType.Number ? undefined : selectedFieldData.fieldName;
      let groupHeadDescriptionName: GroupOverrideDescripOrName = new GroupOverrideDescripOrName(FieldPath.nameof<EstimateItem>("description"), DataType.String, "{{" + selectedFieldData.fieldName + "}}", "Unassigned", unassignedTestFieldName);
      this.sortRowInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedFieldData.fieldName, selectedFieldData.fieldDisplayName, selectedFieldData.dataType, grouping, groupHeadDescriptionName, null, null, null);
    }   
    this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }
}
