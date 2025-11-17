import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { TranslocoDirective } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { I } from '@angular/cdk/a11y-module.d-DBHGyKoh';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
  imports: [
    CommonModule, 
    TranslocoDirective, 
    AiSchedulesPreviewGridComponent,

  ],
  standalone: true,
})
export class AiSchedulesPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() currentSchedule: AISchedule;
  @Input() showScheduleCategories: boolean = false;

  scheduleCategories: Record<ScheduleCategory, string> = {
  constructor() {
    schedule

  }

  categoryUpdated(event: any) {
    console.log('Category updated to: ', event);
  }
}
