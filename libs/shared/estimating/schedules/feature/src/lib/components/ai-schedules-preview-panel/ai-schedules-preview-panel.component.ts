import { Component, Input } from '@angular/core';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
  standalone: false,
})
export class AiSchedulesPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() currentSchedule: AISchedule;

  constructor() {}
}
