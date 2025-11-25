import { CommonModule } from '@angular/common';
import { Component, Inject, Input } from '@angular/core';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { AISchedule, ScheduleCategory, TranslatedCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { featureScopeFactory } from '../../transloco.scope';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';

@Component({
  selector: 'mep-ai-schedules-preview-panel',
  templateUrl: './ai-schedules-preview-panel.component.html',
  styleUrls: ['./ai-schedules-preview-panel.component.scss'],
  imports: [
    CommonModule, 
    TranslocoDirective, 
    AiSchedulesPreviewGridComponent,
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
  @Input() currentSchedule: AISchedule;
  @Input() showScheduleCategories: boolean = false;

  currentScheduleCategory: TranslatedCategory;
  translatedScheduleCategories: TranslatedCategory[] = [];

  constructor(
    private translocoService: TranslocoService,
    private schedulesFacade: SchedulesFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) { }

  ngOnInit() {
    this.translocoService.selectTranslateObject('schedules.scheduleCategories')
      .subscribe(translations => {
        this.translatedScheduleCategories = Object.values(ScheduleCategory).map(categoryKey => {
          return {
          key: categoryKey,
          value: translations[categoryKey.toString()]
        };
      });
      this.translatedScheduleCategories.sort((a, b) => a.value.localeCompare(b.value));
    });
  }

  onCategoryChange(category: TranslatedCategory) {
    this.schedulesFacade.updateScheduleCategory(this.currentSchedule.id,  category.key);
  }
}
