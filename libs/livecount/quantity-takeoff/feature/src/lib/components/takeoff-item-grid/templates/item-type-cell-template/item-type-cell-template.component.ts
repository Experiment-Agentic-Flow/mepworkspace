import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-item-type-cell-template',
  templateUrl: './item-type-cell-template.component.html',
  styleUrls: ['./item-type-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ItemTypeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  getLookupDataSource = (rowData) => {
    return super.loadCellLookupData(rowData);
  };

  itemTypeChanged(cell, event: any) {
    let itemType: string = event.value;
    cell.setValue(itemType);
  }

  isElement(data) {
    return data.parentId && data.parentId !== null;
  }
}
