import { Component, OnInit, Input } from '@angular/core';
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

    let element = document.getElementById("bsComboBoxSortPanel");

    if (element) {
      element.focus();
    }
  }

  addNewSortRow() {
    var sortInfo = new ViewSortInfo(EstimateItem.typeId, this.selectedView, this.descriptionOrNameField, DataType.String, GroupMode.None);

    let sortInfoRow = EditingViewSortInfo.fromViewSortInfo(sortInfo);
    this.allSortInfo = [...this.allSortInfo, sortInfoRow];

    setTimeout(() => {
      if (sortInfoRow.bsComboBox) {
        sortInfoRow.bsComboBox.focused = true;
      }

      let divSortGroupRow = sortInfoRow.divSortGroupRow;
      if (divSortGroupRow) {
        divSortGroupRow.scrollIntoView();
      }
    }, 0);
  }
}
