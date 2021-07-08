import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/mep-grid/feature';


@Component({
  templateUrl: './work-breakdown-cell-template.component.html',
  styleUrls: ['./work-breakdown-cell-template.component.scss'],
})
export class WorkBreakdownCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  
}
