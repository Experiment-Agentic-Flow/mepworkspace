import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { DataType } from '../../spreadsheet/field/DataType';
import { EditingViewSortInfo } from '../group-sort-model';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { FieldPath } from '../../spreadsheet/field/FieldPath';

@Component({
  selector: 'hcworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss']
})
export class GroupSortPanelComponent implements OnInit {

  @ViewChild('fieldBsCombo', { static: false }) fieldBsCombo;

  @Input('viewSortInfoArray') set setViewSortInfo(value: ViewSortInfo[]) {
    if (value) {
      this.viewSortInfoArray = value;
    }
  }

  @Input('sortChipDelete') set setDeleteViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.allSortInfo.remove(value)
    }
  }

  @Input() selectedView: string;

  @Output() updatedSortGroupInfo = new EventEmitter<ViewSortInfo[]>();
  @Output() sortGroupInfo = new EventEmitter<EditingViewSortInfo>();
  @Output() isFocusedSidePanel = new EventEmitter<boolean>();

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
    let index = this.allSortInfo.findIndex(x => x.viewSortInfo.fieldDisplayName == editingViewSortInfo.viewSortInfo.fieldDisplayName)
    if (index === -1) { index = this.allSortInfo.findIndex(x => x.isNewSortRow == true); }
    this.allSortInfo[index] = editingViewSortInfo;
    let viewSortInfo: ViewSortInfo[] = this.allSortInfo.map(x => x.viewSortInfo);
    this.updatedSortGroupInfo.emit(viewSortInfo);
    this.allSortInfo.forEach(sortInfo => {
      sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
      this.sortGroupInfo.emit(sortInfo);
    })
  }

  onFocusedSidePanel(event) {
    this.isFocusedSidePanel.emit(event);
  }
}
