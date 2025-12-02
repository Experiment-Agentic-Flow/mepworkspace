import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { featureScopeFactory } from '../../transloco.scope';
import { AiSchedulesPreviewPanelItemComponent } from '../ai-schedules-preview-panel-item/ai-schedules-preview-panel-item.component';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
  imports: [
    CommonModule, 
    AiSchedulesPreviewPanelItemComponent,
    NgSelectModule,
    FormsModule
  ],
   providers: [
  ],
  standalone: true,
})
export class AiSchedulesPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() aiSchedules: AISchedule[] = [];
  @Input() showScheduleCategories: boolean = false;
  constructor(  ) { }
 
}
