import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailGridExtensionMethods } from '../../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: TakeoffAuditTrailGridExtensionMethods;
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
