import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { DataType } from '../../spreadsheet/field/DataType';
import { EditingViewSortInfo } from '../editing-group-sort-model';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { FieldPath } from '../../spreadsheet/field/FieldPath';
import { SortInfo } from '../../spreadsheet/field/SortInfo';

@Component({
  selector: 'hcworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss']
})
export class GroupSortPanelComponent implements OnInit {

  @Input() selectedView: string;
  @Output() updatedSortGroupInfo = new EventEmitter<any>(); 
  @Output() sortGroupInfo = new EventEmitter<EditingViewSortInfo>(); 

  @ViewChild('fieldBsCombo', { static: false }) fieldBsCombo;

  @Input('viewSortInfoArray') set setViewSortInfo(value: ViewSortInfo[]) {
    if (value) {
      this.viewSortInfoArray = value;
      this.allSortInfo = this.viewSortInfoArray.map(entry => EditingViewSortInfo.fromViewSortInfo(entry));
    }
  }

  viewSortInfoArray: ViewSortInfo[];
  allSortInfo: EditingViewSortInfo[] = [];
  isExpanded: boolean = false;
  isNewGroupSortRow: boolean = false;

  private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

  constructor() { }

  ngOnInit() {
  }

  get hasNewSortRow(): boolean {
    return this.allSortInfo.any(
      sortItem => sortItem.isNewSortRow
    );
  }

  addNewSortRow() {
    if (!this.hasNewSortRow) {
      this.allSortInfo.forEach(sortRow => (sortRow.isExpanded = false));
      var sortInfo = new ViewSortInfo(EstimateItem.typeId, this.selectedView, this.descriptionOrNameField, DataType.String, GroupMode.None);

      let sortInfoRow = EditingViewSortInfo.fromViewSortInfo(sortInfo);
      this.allSortInfo = [...this.allSortInfo, sortInfoRow];

      sortInfoRow.isExpanded = true;
      sortInfoRow.isRowSelected = true;

      setTimeout(() => {
        if (sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox.hierarchicalButton.nativeElement) {
          sortInfoRow.fieldComboBox.hierarchicalButton.nativeElement.focus();
        }
        
        let divSortGroupRow = sortInfoRow.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  updateNewSortRow(event) {
    let index = this.allSortInfo.findIndex(x => x.viewSortInfo.fieldDisplayName == event.viewSortInfo.fieldDisplayName)
    if (index === -1)
      index = this.allSortInfo.findIndex(x => x.isNewSortRow == true);
    this.allSortInfo[index] = { ...event };
    let viewSortInfo = this.allSortInfo.map(x => x.viewSortInfo);
    console.log(viewSortInfo);
    this.updatedSortGroupInfo.emit(viewSortInfo);
    this.allSortInfo.forEach(sortInfo =>{
      sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
      this.sortGroupInfo.emit(sortInfo);
    } )
  }

  
}
