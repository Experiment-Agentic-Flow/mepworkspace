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

  @Input('allViewSortInfo') set setAllViewSortInfo(value: ViewSortInfo[]) {
      //On View changes, the Sort/Group should be refreshed
      this.loadSortGroupDetails(value);
  }

  @Input('deleteSortedChip') set setDeleteSortedChip(value: EditingViewSortInfo) {
    if (value) {
      this.allSortInfo.remove(value)
    }
  }

  @Input('removeEmptyRow') set removeEmptyRow(value: string) {
    if (value =="true") {
      this.allSortInfo = this.allSortInfo.filter(entry => !entry.isNewSortRow);
    }
  }

  @Input() selectedView: string;

  @Output() onUpdateAllViewSortInfo = new EventEmitter<ViewSortInfo[]>();
  @Output() onViewSortInfoChip = new EventEmitter<EditingViewSortInfo>();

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
        if (sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox.fieldListButton.nativeElement) {
          sortInfoRow.fieldComboBox.fieldListButton.nativeElement.focus();
        }

        let divSortGroupRow = sortInfoRow.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  updateSortRow(editingViewSortInfo: EditingViewSortInfo) {
    let index = this.allSortInfo.findIndex(x => x.viewSortInfo.fieldDisplayName == editingViewSortInfo.viewSortInfo.fieldDisplayName && x.id == editingViewSortInfo.id)
    if (index === -1) { index = this.allSortInfo.findIndex(x => x.isNewSortRow == true); }
    this.allSortInfo[index] = editingViewSortInfo;
    //Remove the empty data
    let allSortInfo=this.allSortInfo.filter(entry=> !entry.isNewSortRow);
    let viewSortInfo: ViewSortInfo[] = allSortInfo.map(x => x.viewSortInfo);
    this.onUpdateAllViewSortInfo.emit(viewSortInfo);
    this.emitChipDetails();
  }

  emitChipDetails(){
    this.allSortInfo.forEach(sortInfo => {
      if(!sortInfo.isNewSortRow){
        sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
        this.onViewSortInfoChip.emit(sortInfo);
      }    
    })
  }

  loadSortGroupDetails(list : ViewSortInfo[]){
    this.allSortInfo = [];
    if (list) {
      this.allSortInfo = list.map(entry => {
        let viewSort =  EditingViewSortInfo.fromViewSortInfo(entry);
        viewSort.id =  Guid.create().toString();
        return viewSort;
      });
      this.emitChipDetails();
    }
  }
}
