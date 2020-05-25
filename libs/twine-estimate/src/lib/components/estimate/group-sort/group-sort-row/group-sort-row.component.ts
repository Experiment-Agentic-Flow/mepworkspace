import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { FieldListComponent } from '../../field-list/field-list.component';
import { DisplayCategory } from '../../spreadsheet/util/displaycategory';
import { FieldInfoSelectionMode, FieldInfoHeaderMode } from '../../field-list/field-list.model';
import { emptyString } from '../../../../../../../teklamep/elementselector/util/src/lib/util-data';
import { ViewState } from '../../spreadsheet/view/ViewState';
import { InsertColumnManager } from '../../insert-column/insert-column.component';
import { id } from '../../../../../../../teklamep/shared/data-access-msds/src/lib/services/msds.attributes';
import { Guid } from 'guid-typescript';
import { ViewSortInfo, GroupMode, GroupOverrideDescripOrName } from '../../spreadsheet/view/ViewInfo';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { select } from '@ngrx/store';
import { EditingViewSortInfo } from '../editing-group-sort-model';
import { BsComboBoxComponent } from '@hcworkspace/twine-libraries';
import { FieldPath } from '../../spreadsheet/field/FieldPath';
import { BsHierarchicalComboBoxComponent } from '@hcworkspace/twine-libraries';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {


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

  @ViewChild('bsHierarchicalComboBoxSortPanel', { static: false })
  set setComboboxField(value: BsHierarchicalComboBoxComponent) {
    if (this.sortRowInfo) {
      this.sortRowInfo.fieldComboBox = value;
    }
  }
  @Input() isNewSortRow: boolean = false;
  @Input() isExpandedRow: boolean = false;
  @Output() close = new EventEmitter();
  @Output() selectedViewSortInfo = new EventEmitter<any>();

  public fieldData: any[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  sorts: ViewSortInfo;
  sortRowInfo: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];
  selectedField: string;

  constructor(public viewStatePreMep: ViewState) { }

  ngOnInit() {
    //this.sortRowInfo = new EditingViewSortInfo();
    this.init(this.viewStatePreMep.insertColumnManager);
  }

  init(sortInfoManager: InsertColumnManager) {
    this.fieldData = sortInfoManager.displayCategories;
    console.log(this.fieldData);
    sortInfoManager.displayCategories.forEach(item => {
      let disabled = false;      

      let members = [];
      if (item.categoryName == "") {
       
        item.members.forEach(itemData => { 
          disabled=false;
          if(this.allSortRow)
          {
             var data =  this.allSortRow.filter(x=>x.viewSortInfo.fieldDisplayName == itemData.fieldDisplayName);
             if(data && data.length >0)
             {
                disabled=true;
             }
            }
          this.sortData.push(new SortData(itemData.fieldDisplayName, itemData.iconName, undefined, itemData.memberNameProperty, itemData.memberKeyProperty,disabled));
         });
      
    }
      else {
        item.members.forEach(itemData => {
          disabled=false;
          var data =  this.allSortRow.filter(x=>x.viewSortInfo.fieldDisplayName == itemData.fieldDisplayName);
          if(data && data.length >0)
          {
             disabled=true;
          }
           members.push({ name: itemData.fieldDisplayName, id: Guid.create().toString(),disabled:disabled });
          
          });  
        this.sortData.push(new SortData(item.categoryName, item.iconName, members, item.memberNameProperty, item.memberKeyProperty))
      }
    });
  }

  onClose() {
    this.close.emit();
  }

  onSelectedFieldIds(selectedField: any) {
    if (!this.isDisabled) {
      if (this.sortRowInfo.isNewSortRow) {
        this.sortRowInfo.isCreateSave = true;
        this.sortRowInfo.isRowSelected = true;
        this.sortRowInfo.id = Guid.create().toString()
        let id = this.sortRowInfo.isNewSortRow;
        // We get the Object from sortRowInfo property thats'y i commented it
        // let editSortInfo = new EditingViewSortInfo();
        // editSortInfo.isRowSelected = true;
        let selectedFieldData: any;
        if (selectedField.key.indexOf('@') > -1) {
          let selectedHeader = this.sortData.find(x => x.id == selectedField.key.split('@')[0]);
          selectedFieldData = this.fieldData.find(x => x.categoryName == selectedHeader.name).members.find(x => x.fieldDisplayName == selectedField.text);
          this.selectedField = selectedFieldData.fieldDisplayName;
        }
        else {
          selectedFieldData = this.fieldData.find(x => x.categoryName == "").members.find(x => x.fieldDisplayName = selectedField.text)
          this.selectedField = selectedFieldData.fieldDisplayName;
        }
        this.constructGroupSortInfo(selectedFieldData);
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
    debugger;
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
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  onKeyUpGrouping(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleGroup();
    }
  }

  toggleSorting() {
    this.sortRowInfo.descending = !this.sortRowInfo.descending;
    this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
    //this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  constructGroupSortInfo(selectedFieldData: any) {
    let grouping = this.sortRowInfo.grouping ? GroupMode.HeadTotals : GroupMode.None;
    if (selectedFieldData.fieldName.indexOf("wbsItemsByCode.") > -1) {
      let fieldName = selectedFieldData.fieldName.split(".", 2).join(".");
      let groupHeadDescriptionName: GroupOverrideDescripOrName = new GroupOverrideDescripOrName(FieldPath.nameof<EstimateItem>("description"), selectedFieldData.dataType, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", "Unassigned", fieldName)
      console.log(groupHeadDescriptionName);
      this.sortRowInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedFieldData.fieldName, selectedFieldData.fieldDisplayName, selectedFieldData.dataType, grouping, groupHeadDescriptionName, null, null, null);
    }
    else {
      this.sortRowInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedFieldData.fieldName, selectedFieldData.fieldDisplayName, selectedFieldData.dataType, grouping, null, null, null, null);
    }
    this.sortRowInfo.viewSortInfo.descending = this.sortRowInfo.descending;
  //  this.selectedViewSortInfo.emit(this.sortRowInfo);
  }
}

export class SortData {
  public name: string;
  public id: string;
  public disabled :boolean;
  constructor(public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string,
    isDisabled :boolean = false
    ) {
    this.id = Guid.create().toString();
    this.name = categoryName;
      this.disabled = isDisabled;

  }
}
