import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-ai-detections-cell-template',
  templateUrl: './ai-detections-cell-template.component.html',
  styleUrl: './ai-detections-cell-template.component.scss',
  standalone: false
})
export class AIDetectionsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
