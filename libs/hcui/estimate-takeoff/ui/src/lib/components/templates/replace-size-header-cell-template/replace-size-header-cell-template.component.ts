import { Component, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-replace-size-header-cell-template',
  templateUrl: './replace-size-header-cell-template.component.html',
  styleUrls: ['./replace-size-header-cell-template.component.scss'],
})
export class ReplaceSizeHeaderCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {}

  displayStar(cell) {
    const selectedItemData = super.loadCellLookupData(cell);

    return selectedItemData && selectedItemData.sizes?.length > 1 ? true : false;
  }
}
