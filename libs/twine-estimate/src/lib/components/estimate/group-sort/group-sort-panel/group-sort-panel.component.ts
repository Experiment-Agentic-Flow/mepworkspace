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
      this.allEditingViewSortInfo.remove(value)
    }
  }

  @Input('removeEmptyRow') set removeEmptyRow(value: string) {
    if (value =="true") {
      this.allEditingViewSortInfo = this.allEditingViewSortInfo.filter(entry => !entry.isNewSortRow);
    }
  }

  @Input() selectedView: string;

  @Output() onViewSortInfoUpdate = new EventEmitter<ViewSortInfo[]>();
  @Output() onEditingViewSortInfo = new EventEmitter<EditingViewSortInfo>();
  @Output() keepSidePanelOpen = new EventEmitter<boolean>();

  allEditingViewSortInfo: EditingViewSortInfo[] = [];
  isExpanded: boolean = false;
  isNewGroupSortRow: boolean = false;
  private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

  constructor() { }

  ngOnInit() {
  }

  get hasNewSortRow(): boolean {
    return this.allEditingViewSortInfo.any(
      sortItem => sortItem.isNewSortRow
    );
  }

  addNewSortRow() {
    if (!this.hasNewSortRow) {
      var viewSortInfo = new ViewSortInfo(EstimateItem.typeId, this.selectedView, this.descriptionOrNameField, DataType.String, GroupMode.HeadTotals);

      let editingViewSortInfo = EditingViewSortInfo.fromViewSortInfo(viewSortInfo);
      this.allEditingViewSortInfo = [...this.allEditingViewSortInfo, editingViewSortInfo];

      editingViewSortInfo.isExpanded = true;
      editingViewSortInfo.isRowSelected = true;

      setTimeout(() => {
        if (editingViewSortInfo.fieldComboBox && editingViewSortInfo.fieldComboBox && editingViewSortInfo.fieldComboBox.fieldListButton) {
          editingViewSortInfo.fieldComboBox.fieldListButton.input.nativeElement.focus();
        }

        let divSortGroupRow = editingViewSortInfo.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  updateSortRow(editingViewSortInfo: EditingViewSortInfo) {
    let index = this.allEditingViewSortInfo.findIndex(x => x.viewSortInfo.fieldDisplayName == editingViewSortInfo.viewSortInfo.fieldDisplayName && x.id == editingViewSortInfo.id)
    if (index === -1) { index = this.allEditingViewSortInfo.findIndex(x => x.isNewSortRow == true); }
    this.allEditingViewSortInfo[index] = editingViewSortInfo;
    //Remove the empty data
    let allSortInfo=this.allEditingViewSortInfo.filter(entry=> !entry.isNewSortRow);
    let viewSortInfo: ViewSortInfo[] = allSortInfo.map(x => x.viewSortInfo);
    this.onViewSortInfoUpdate.emit(viewSortInfo);
    this.emitChipDetails();
  }

  emitChipDetails(){
    this.allEditingViewSortInfo.forEach(sortInfo => {
      if(!sortInfo.isNewSortRow){
        sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
        this.onEditingViewSortInfo.emit(sortInfo);
      }    
    })
  }

  loadSortGroupDetails(list : ViewSortInfo[]){
    this.allEditingViewSortInfo = [];
    if (list) {
      this.allEditingViewSortInfo = list.map(entry => {
        let viewSort =  EditingViewSortInfo.fromViewSortInfo(entry);
        viewSort.id =  Guid.create().toString();
        return viewSort;
      });
      this.emitChipDetails();
    }
  }

  restrictSidePanelClosing(event: boolean){
    this.keepSidePanelOpen.emit(event);
  }

  onFocusOut(event){
    this.keepSidePanelOpen.emit(false);
  }
}
