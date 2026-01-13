import { CommonModule } from '@angular/common';
import { Component, effect, input,  } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { AISchedule, TranslatedCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { getCategoriesForIndustry } from '@hcworkspace/shared/estimating/schedules/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { featureScopeFactory } from '../../transloco.scope';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-ai-schedules-preview-panel-item',
  templateUrl: './ai-schedules-preview-panel-item.component.html',
  styleUrls: ['./ai-schedules-preview-panel-item.component.scss'],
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
export class AiSchedulesPreviewPanelItemComponent {
  currentSchedule = input<AISchedule>(); 
  showScheduleCategories = input<boolean>(false);
  industry = this.estimatesApi.selectedEstimateIndustry();

  currentScheduleCategory: TranslatedCategory;
  translatedScheduleCategories: TranslatedCategory[] = [];

  constructor(
    private translocoService: TranslocoService,
    private schedulesFacade: SchedulesFacade,
    private estimatesApi: EstimatesApi
  ) { 
    effect(() => {
      const category = this.currentSchedule()?.category;

      this.currentScheduleCategory = category ? {
        key: category,
        value: this.translocoService.translate(`schedules.scheduleCategories.${category}`)
      } : null;
    });
  }

  ngOnInit() {
   
    this.translocoService.selectTranslateObject('schedules.scheduleCategories')
      .subscribe(translations => {
        const industryCategories = getCategoriesForIndustry(this.industry);

        this.translatedScheduleCategories = industryCategories.map(categoryKey => {
          return {
          key: categoryKey,
          value: translations[categoryKey.toString()]
        };
      });
      //this.translatedScheduleCategories.sort((a, b) => a.value.localeCompare(b.value));
    });
  }

  onCategoryChange(category: TranslatedCategory) {
    this.schedulesFacade.updateScheduleCategory(this.currentSchedule().id,  category.key);
  }
}
