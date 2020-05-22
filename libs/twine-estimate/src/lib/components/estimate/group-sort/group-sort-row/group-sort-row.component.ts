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
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { select } from '@ngrx/store';
import { EditingViewSortInfo } from '../editing-group-sort-model';
import { BsComboBoxComponent } from '@hcworkspace/twine-libraries';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {
  @Output() close = new EventEmitter();
  @Output() selectedViewSortInfo=new EventEmitter<any>();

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

  @ViewChild('comboboxField', { static: false })
  set setComboboxField(value: BsComboBoxComponent) {
    if (this.sortRow) {
      this.sortRow.fieldComboBox = value;
    }
  }

  @Input() isNewSortRow: boolean = false;
  @Input() isExpandedRow: boolean = false;

  public fieldData: any[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  sorts: ViewSortInfo;
  sortRowInfo: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];


  constructor(public viewStatePreMep: ViewState) { }

  ngOnInit() {
    this.sortRowInfo=new EditingViewSortInfo();
    this.init(this.viewStatePreMep.insertColumnManager);
  }

  init(sortInfoManager: InsertColumnManager) {
    this.fieldData = sortInfoManager.displayCategories;
    sortInfoManager.displayCategories.forEach(item => {
      let members = [];
      if (item.categoryName == "") {
        item.members.forEach(item => { this.sortData.push(new SortData(item.fieldDisplayName, item.iconName, undefined, item.memberNameProperty, item.memberKeyProperty)) });
      }
      else {
        item.members.forEach(item => { members.push({ name: item.fieldDisplayName, id: Guid.create().toString() }) });
        this.sortData.push(new SortData(item.categoryName, item.iconName, members, item.memberNameProperty, item.memberKeyProperty))
      }
    });
  }

  onClose() {
    this.close.emit();
  }


  // saveChanges() {
  //   if (!this.isDisabled) {
  //     if (this.sortRow.isNewSortRow) {
  //       this.sortRow.isCreateSave = true;
  //     }
  //   }
  // }

  onSelectedFieldIds(selectedField: any) {
    if (!this.isDisabled) {
      if (this.sortRow.isNewSortRow) {
        this.sortRow.isCreateSave = true;
        this.sortRow.isRowSelected = true;
        this.sortRow.id = Guid.create().toString() 
        this.selectedFieldData = this.fieldData.find(x => x.categoryName == selectedField.text);
        if (!this.selectedFieldData) {
          if (selectedField.key.indexOf('@') > -1) {
            this.sortRow.isCreateSave = false;
            let selectedHeader = this.sortData.find(x => x.id == selectedField.key.split('@')[0]);
            this.selectedFieldData = this.fieldData.find(x => x.categoryName == selectedHeader.name).members.find(x => x.fieldDisplayName == selectedField.text);
          }
      }
      else{
        selectedFieldData=this.fieldData.find(x => x.categoryName == "").members.find(x=>x.fieldDisplayName=selectedField.text)
      }
    this.constructGroupSortInfo(selectedFieldData);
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
      return this.sortRow.isCreateSave;
    if (this.sortRow.isNewSortRow) {
    }
  }
  get isEditable(): boolean {
    return this.sortRow.isNewSortRow;
  }
  toggleExpandSort() {
    if (!this.isDisabled) {
  }
    }
      event.preventDefault();
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
  onKeypressExpandOrCollapse1(event: KeyboardEvent) {
  }

    }
      this.toggleExpandSort();
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {

  onKeyupExpandOrCollapse1(event: KeyboardEvent) {
  }
    }
          let divSortGroupRow = this.sortRow.divSortGroupRow;
          if (divSortGroupRow) {
            divSortGroupRow.scrollIntoView();
          }
      }
        }, 0);

      this.sortRow.isExpanded = !this.sortRow.isExpanded;

      if (this.sortRow.isExpanded) {
        this.allSortRow.forEach(sortRow => {
          sortRow.isExpanded = sortRow.id === this.sortRow.id;
        });

        setTimeout(() => {

  toggleGroup(){
    this.sortRowInfo.grouping=!this.sortRowInfo.grouping;
    this.sortRowInfo.viewSortInfo.grouping=this.sortRowInfo.grouping?GroupMode.HeadTotals:GroupMode.None;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  onKeyUpGrouping(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
        this.toggleGroup();
    }
  }
  
  toggleSorting(){
    this.sortRowInfo.descending=!this.sortRowInfo.descending;
    this.sortRowInfo.viewSortInfo.descending=this.sortRowInfo.descending;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }

  constructGroupSortInfo(data:any){
    let grouping=this.sortRowInfo.grouping?GroupMode.HeadTotals:GroupMode.None;
    this.sortRowInfo.viewSortInfo=new ViewSortInfo(EstimateItem.typeId,data.fieldName,data.fieldDisplayName,data.dataType,GroupMode.HeadTotals,null,null,null,null);
    this.sortRowInfo.viewSortInfo.descending=this.sortRowInfo.descending;
    this.selectedViewSortInfo.emit(this.sortRowInfo);
  }
}

export class SortData {
  public name: string;
  public id: string;
  constructor(public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string) {
    this.id = Guid.create().toString();
    this.name = categoryName;

  }
}
