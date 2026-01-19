import { Component, Inject, Input, output, signal } from '@angular/core';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { DxTreeViewModule } from 'devextreme-angular';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';
import { take } from 'rxjs';

@Component({
  selector: 'mep-ai-schedules-list',
  templateUrl: './ai-schedules-list.component.html',
  styleUrl: './ai-schedules-list.component.scss',
  imports: [
    DxTreeViewModule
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
export class AiSchedulesListComponent {
  treeDataSource = signal<any[]>([]);
  checkedItemsChange = output<AISchedule[]>();
  
  @Input() set aiSchedules(schedules: AISchedule[]) {
    if (schedules) {
      const copiedSchedules = [...schedules]; 
      const transformed = this.convertToTreeViewItems(copiedSchedules);
      this.treeDataSource.set(transformed);
      this.checkedItemsChange.emit(copiedSchedules);
    }
  }

  translatedScheduleCategories: any[] = [];
  
  constructor(  
    private translocoService: TranslocoService,
     @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
     this.translocoService.selectTranslateObject(`${featureScopeName}.scheduleCategories`).pipe(take(1))
      .subscribe(translations => {
        this.translatedScheduleCategories = translations;
      });
  }

   // 1. Force nodes to stay open
  preventCollapse(e: any) {
    e.cancel = true;
  }

  convertToTreeViewItems(schedules: AISchedule[]) {

    const groupMap = new Map<string, any>();

    schedules.sort((a, b) => {
      return a.name.localeCompare(b.name);
    });

    schedules.forEach(item => {
      const categoryName = item.category || ScheduleCategory.Uncategorized;
      
      if (!groupMap.has(categoryName)) {
        groupMap.set(categoryName, {
          id: `category_${categoryName}`,
          text: this.translatedScheduleCategories[categoryName .toString()],
          expanded: true,
          selected: true,
          items: []
        });
      }
      groupMap.get(categoryName).items.push({
        id: item.id,
        text: item.name,
        data: item // Store original data
      });
    });

    const categoryArray = Array.from(groupMap.values());
    // Sort categories alphabetically
    categoryArray.sort((a, b) => a.text.localeCompare(b.text));
    return categoryArray;
  }

   onSelectionChanged(e: any) {
    const nodes = e.component.getSelectedNodes();
    const selectedItems = [];

    nodes.forEach((node: any) => {
    node.items?.forEach((childNode: any) => {
      if (childNode.selected)
      {
        selectedItems.push(childNode.itemData.data as AISchedule);
      }
      });
    });
    this.checkedItemsChange.emit(selectedItems);
  }
}

  


