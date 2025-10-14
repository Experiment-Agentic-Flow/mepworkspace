import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateExtensionMethods } from '@hcworkspace/hcui/takeoff/shared/ui';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: CountLengthCellTemplateExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  onDataChange($event, cellInfo) {
    cellInfo.setValue($event.value);
  }

  showAnnotation(cellData) {
    const { showAnnotationIcon } = this.extensionMethods.loadCellLookupData(cellData);
    return showAnnotationIcon;
  }
}
