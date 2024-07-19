import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TypicalItemsGridExtensionMethods } from '../../configuration/typical-items-grid-extension-methods';
@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: TypicalItemsGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  onDataChange($event, cellInfo) {
    cellInfo.setValue($event.value);
  }

  showAnnotation(cellData) {
    const { showAnnotationIcon } = this.extensionMethods.lengthAndCountCellLookupData(cellData);
    return showAnnotationIcon;
  }
}
