import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { TranslocoDirective } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
   imports: [CommonModule, TranslocoDirective, AiSchedulesPreviewGridComponent],
  standalone: true,
})
export class AiSchedulesPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() currentSchedule: AISchedule;

  constructor() {}
}
