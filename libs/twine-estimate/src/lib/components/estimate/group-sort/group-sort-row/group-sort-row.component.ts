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
import { ViewSortInfo } from '../../spreadsheet/view/ViewInfo';
import { EditingViewSortInfo } from './Edit-ViewSortInfoModel';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { select } from '@ngrx/store';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {
  @Input() isNewSortRow: boolean = false;
  @Input() isExpandedRow: boolean = false;
  @Output() close = new EventEmitter();

  public fieldListComponent: FieldListComponent[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: string[];
  sorts: ViewSortInfo[];
  selectedFieldData: string;

  constructor(public viewStatePreMep: ViewState) {}

  ngOnInit() {
    this.init(this.viewStatePreMep.insertColumnManager);
  }

  init(sortInfoManager: InsertColumnManager) {
    sortInfoManager.displayCategories.forEach(item => {
      this.sortData.push(
        new SortData(item.categoryName, item.iconName, item.members, item.memberNameProperty, item.memberKeyProperty)
      );
    });
  }

  toggleExpandSort() {
    this.isExpandedRow = !this.isExpandedRow;
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandSort();
    }
  }

  onClose() {
    this.close.emit();
  }

  onSelectedFieldIds(selectedIds: string[]) {
    let editSortInfo = new EditingViewSortInfo();
    editSortInfo.isRowSelected = true;
    this.sortData.forEach(items =>
      items.members.forEach(item => {
        if (item.fieldName == selectedIds[0]) this.selectedFieldData = item.fieldDisplayName;
      })
    );
    //editSortInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedIds[0], fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.None)
  }

  get sortDataModel(): SortData[] {
    debugger;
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
}

export class SortData {
  public name: string;
  public id: string;
  constructor(
    public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string
  ) 
  {
    this.id = Guid.create().toString();
    this.name = categoryName;
  }
}
