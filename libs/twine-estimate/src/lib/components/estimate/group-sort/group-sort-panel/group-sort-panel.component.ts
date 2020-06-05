import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { DataType } from '../../spreadsheet/field/DataType';
import { EditingViewSortInfo } from '../group-sort-model';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { FieldPath } from '../../spreadsheet/field/FieldPath';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'hcworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss']
})
export class GroupSortPanelComponent implements OnInit {

  @ViewChild('fieldBsCombo', { static: false }) fieldBsCombo;

  @Input('viewSortInfoArray') set setViewSortInfo(value: ViewSortInfo[]) {
      //On View changes, the Sort/Group should be refreshed
      this.refreshSortGroupDetails(value);
  }

  @Input('sortChipDelete') set setDeleteViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.allSortInfo.remove(value)
    }
  }

  @Input('removeEmptyRow') set removeEmptyField(value: string) {
    if (value =="true") {
      this.allSortInfo = this.allSortInfo.filter(entry => !entry.isNewSortRow);
    }
  }

  @Input() selectedView: string;

  @Output() updatedSortGroupInfo = new EventEmitter<ViewSortInfo[]>();
  @Output() sortGroupInfo = new EventEmitter<EditingViewSortInfo>();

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
      var sortInfo = new ViewSortInfo(EstimateItem.typeId, this.selectedView, this.descriptionOrNameField, DataType.String, GroupMode.HeadTotals);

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

  updateNewSortRow(editingViewSortInfo: EditingViewSortInfo) {
    let index = this.allSortInfo.findIndex(x => x.viewSortInfo.fieldDisplayName == editingViewSortInfo.viewSortInfo.fieldDisplayName && x.id == editingViewSortInfo.id)
    if (index === -1) { index = this.allSortInfo.findIndex(x => x.isNewSortRow == true); }
    this.allSortInfo[index] = editingViewSortInfo;
    //Remove the empty data
    let allSortInfo=this.allSortInfo.filter(entry=> !entry.isNewSortRow);
    let viewSortInfo: ViewSortInfo[] = allSortInfo.map(x => x.viewSortInfo);
    this.updatedSortGroupInfo.emit(viewSortInfo);
    this.emitChipDetails();
  }

  emitChipDetails(){
    this.allSortInfo.forEach(sortInfo => {
      if(!sortInfo.isNewSortRow){
        sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
        this.sortGroupInfo.emit(sortInfo);
      }    
    })
  }

  refreshSortGroupDetails(list : ViewSortInfo[]){
    this.allSortInfo = [];
    if (list) {
      this.allSortInfo = list.map(entry => {
        let viewSort =  EditingViewSortInfo.fromViewSortInfo(entry);
        viewSort.id =  Guid.create().toString();
        return viewSort
      });
      this.emitChipDetails();
    }
  }
}
