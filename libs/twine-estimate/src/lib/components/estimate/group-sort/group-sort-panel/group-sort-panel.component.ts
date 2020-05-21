import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { DataType } from '../../spreadsheet/field/DataType';
import { EditingViewSortInfo } from '../editing-group-sort-model';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { FieldPath } from '../../spreadsheet/field/FieldPath';

@Component({
  selector: 'hcworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss']
})
export class GroupSortPanelComponent implements OnInit {

  @Input() selectedView: string;

  @ViewChild('fieldBsCombo', { static: false }) fieldBsCombo;

  allSortInfo: EditingViewSortInfo[] = [];
  isExpanded: boolean = false;
  isNewGroupSortRow: boolean = false;

  private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

  constructor() { }

  ngOnInit() {
  }

  addSortRow() {
    this.isNewGroupSortRow = true;
    this.isExpanded = true;
  }

  get hasNewSortRow(): boolean {
    return this.allSortInfo.any(
      sortItem => sortItem.isNewSortRow
    );
  }

  addNewSortRow() {
    if (!this.hasNewSortRow) {
      var sortInfo = new ViewSortInfo(EstimateItem.typeId, this.selectedView, this.descriptionOrNameField, DataType.String, GroupMode.None);

      let sortInfoRow = EditingViewSortInfo.fromViewSortInfo(sortInfo);
      this.allSortInfo = [...this.allSortInfo, sortInfoRow];

      setTimeout(() => {
        if (sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox && sortInfoRow.fieldComboBox.bsButton.nativeElement) {
          sortInfoRow.fieldComboBox.bsButton.nativeElement.focus();
        }
        //TODO: need to fix this 
        let divSortGroupRow = sortInfoRow.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }
}
