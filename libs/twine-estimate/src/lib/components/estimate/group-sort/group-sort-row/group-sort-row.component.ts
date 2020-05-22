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

  @Input() isNewSortRow: boolean = false;
  @Input() isExpandedRow: boolean = false;

  public fieldData: any[] = [];
  public sortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  sorts: ViewSortInfo[];
  selectedFieldData: any;
  sortRow: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];


  constructor(public viewStatePreMep: ViewState) { }

  ngOnInit() {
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
    debugger;
    if (!this.isDisabled) {
      if (this.sortRow.isNewSortRow) {
        this.sortRow.isCreateSave = true;
        // let editSortInfo = new EditingViewSortInfo();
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
        //editSortInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, selectedIds[0], fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.None)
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
    if (this.sortRow.isNewSortRow) {
      return this.sortRow.isCreateSave;
    }
  }
  get isEditable(): boolean {
    return this.sortRow.isNewSortRow;
  }

  toggleExpandSort() {
    if (!this.isDisabled) {
      this.sortRow.isExpanded = !this.sortRow.isExpanded;

      if (this.sortRow.isExpanded) {
        this.allSortRow.forEach(sortRow => {
          sortRow.isExpanded = sortRow.id === this.sortRow.id;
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
      this.toggleExpandSort();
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
