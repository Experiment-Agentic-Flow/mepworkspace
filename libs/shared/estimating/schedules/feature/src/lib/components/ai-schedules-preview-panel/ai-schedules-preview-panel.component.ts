import { CommonModule } from '@angular/common';
import { Component, Inject, Input } from '@angular/core';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { AISchedule, ScheduleCategory, TranslatedCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { featureScopeFactory } from '../../transloco.scope';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { AiSchedulesPreviewPanelItemComponent } from '../ai-schedules-preview-panel-item/ai-schedules-preview-panel-item.component';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
  imports: [
    CommonModule, 
    TranslocoDirective, 
    AiSchedulesPreviewGridComponent,
    AiSchedulesPreviewPanelItemComponent,
    NgSelectModule,
    FormsModule
  ],
   providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  standalone: true,
})
export class AiSchedulesPreviewPanelComponent {
  @Input() scheduleLoaded = false;
  @Input() aiSchedules: AISchedule[] = [];
  @Input() showScheduleCategories: boolean = false;
  constructor(  ) { }

  ngOnInit() {
  }
 
}
