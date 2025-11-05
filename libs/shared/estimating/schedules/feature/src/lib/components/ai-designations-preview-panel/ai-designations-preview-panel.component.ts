import { Component, Input } from '@angular/core';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';

@Component({
  selector: 'mep-ai-designations-preview-panel',
  templateUrl: './ai-designations-preview-panel.component.html',
  styleUrls: ['./ai-designations-preview-panel.component.scss'],
  standalone: false,
})
export class AiDesignationsPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() currentSchedule: AISchedule;

  constructor() {}
}
