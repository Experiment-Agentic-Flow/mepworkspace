import { Component, effect, input, Signal, untracked } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { AISchedule, ScheduleCategory, TranslatedCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { getCategoriesForIndustry } from '@hcworkspace/shared/estimating/schedules/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { featureScopeFactory } from '../../transloco.scope';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../schedules-flags';

@Component({
  selector: 'mep-ai-schedules-preview-panel-item',
  templateUrl: './ai-schedules-preview-panel-item.component.html',
  styleUrls: ['./ai-schedules-preview-panel-item.component.scss'],
  imports: [TranslocoDirective, AiSchedulesPreviewGridComponent, NgSelectModule, FormsModule],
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

  readonly designationLinkAutocount: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DesignationLinkAutocount
  );

  constructor(
    private translocoService: TranslocoService,
    private schedulesFacade: SchedulesFacade,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    effect(() => {
      const category = this.currentSchedule()?.category;
      const scheduleId = this.currentSchedule()?.id;
      const useUncategorizedDefault = !this.showScheduleCategories() && this.designationLinkAutocount();

      if (!category && useUncategorizedDefault && scheduleId) {
        untracked(() => this.schedulesFacade.updateScheduleCategory(scheduleId, ScheduleCategory.Uncategorized));
      }

      this.currentScheduleCategory = category
        ? {
            key: category,
            value: this.translocoService.translate(`schedules.scheduleCategories.${category}`),
          }
        : useUncategorizedDefault
          ? {
              key: ScheduleCategory.Uncategorized,
              value: this.translocoService.translate(`schedules.scheduleCategories.${ScheduleCategory.Uncategorized}`),
            }
          : null;
    });
  }

  ngOnInit() {
    this.translocoService.selectTranslateObject('schedules.scheduleCategories').subscribe((translations) => {
      const industryCategories = getCategoriesForIndustry(this.industry);

      this.translatedScheduleCategories = industryCategories.map((categoryKey) => {
        return {
          key: categoryKey,
          value: translations[categoryKey.toString()],
        };
      });

      if (!this.showScheduleCategories() && this.designationLinkAutocount()) {
        this.translatedScheduleCategories = [
          { key: ScheduleCategory.Uncategorized, value: translations[ScheduleCategory.Uncategorized] },
          ...this.translatedScheduleCategories,
        ];
      }
    });
  }

  onCategoryChange(category: TranslatedCategory) {
    this.schedulesFacade.updateScheduleCategory(this.currentSchedule().id, category.key);
  }
}
