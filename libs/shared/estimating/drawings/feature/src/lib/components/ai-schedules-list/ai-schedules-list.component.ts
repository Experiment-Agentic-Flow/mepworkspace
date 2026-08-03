import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { TRANSLOCO_SCOPE, TranslocoPipe } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-ai-schedules-list',
  templateUrl: './ai-schedules-list.component.html',
  styleUrl: './ai-schedules-list.component.scss',
  imports: [TranslocoPipe],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiSchedulesListComponent {
  readonly checkedItemsChange = output<AISchedule[]>();

  readonly aiSchedules = input.required<AISchedule[]>();

  readonly aiSchedulesByCategory = computed(() => {
    const byCategory = new Map<ScheduleCategory, AISchedule[]>();
    this.aiSchedules().forEach((schedule) => {
      const category = schedule.category || ScheduleCategory.Uncategorized;
      if (!byCategory.has(category)) {
        byCategory.set(category, []);
      }
      byCategory.get(category).push(schedule);
    });
    return byCategory;
  });

  readonly selectedAiScheduleIds = signal<Set<string>>(new Set());

  readonly selectedAiScheduleIdsByCategory = computed(() => {
    const byCategory = new Map<ScheduleCategory, Set<string>>();
    this.aiSchedulesByCategory().forEach((schedules, category) => {
      const selectedIds = new Set<string>();
      schedules.forEach((schedule) => {
        if (this.selectedAiScheduleIds().has(schedule.id)) {
          selectedIds.add(schedule.id);
        }
      });
      byCategory.set(category, selectedIds);
    });
    return byCategory;
  });

  constructor() {
    effect(() => {
      // select all schedules by default
      const aiScheduleIds = this.aiSchedules().map((schedule) => schedule.id);
      this.selectedAiScheduleIds.set(new Set(aiScheduleIds));
    });

    effect(() => {
      const selectedAiSchedules = this.aiSchedules().filter((schedule) =>
        this.selectedAiScheduleIds().has(schedule.id)
      );
      this.checkedItemsChange.emit(selectedAiSchedules);
    });
  }

  toggleSelectionByScheduleId(scheduleId: string) {
    const newSelectedIds = new Set(this.selectedAiScheduleIds());
    if (newSelectedIds.has(scheduleId)) {
      newSelectedIds.delete(scheduleId);
    } else {
      newSelectedIds.add(scheduleId);
    }
    this.selectedAiScheduleIds.set(newSelectedIds);
  }

  toggleSelectionByCategory(category: ScheduleCategory) {
    const aiScheduleIdsInCategory = this.aiSchedules()
      .filter((schedule) => schedule.category === category)
      .map((schedule) => schedule.id);
    const alreadySelected = aiScheduleIdsInCategory.every((id) => this.selectedAiScheduleIds().has(id));

    const newSelectedIds = new Set(this.selectedAiScheduleIds());
    if (alreadySelected) {
      aiScheduleIdsInCategory.forEach((id) => newSelectedIds.delete(id));
    } else {
      aiScheduleIdsInCategory.forEach((id) => newSelectedIds.add(id));
    }
    this.selectedAiScheduleIds.set(newSelectedIds);
  }

  toggleAllSelection() {
    const aiScheduleIds = this.aiSchedules().map((schedule) => schedule.id);
    const alreadySelected = aiScheduleIds.every((id) => this.selectedAiScheduleIds().has(id));

    if (alreadySelected) {
      this.selectedAiScheduleIds.set(new Set());
    } else {
      this.selectedAiScheduleIds.set(new Set(aiScheduleIds));
    }
  }
}
