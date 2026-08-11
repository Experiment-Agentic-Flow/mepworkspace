import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-replace-size-header-cell-template',
  templateUrl: './replace-size-header-cell-template.component.html',
  styleUrls: ['./replace-size-header-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReplaceSizeHeaderCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {}

  checkIsRequiredField(cell) {
    const selectedItemData = super.loadCellLookupData(cell);

    return selectedItemData != null && selectedItemData.sizes?.length > 1 && selectedItemData.catalog !== Catalog.Custom
      ? true
      : false;
  }
}
