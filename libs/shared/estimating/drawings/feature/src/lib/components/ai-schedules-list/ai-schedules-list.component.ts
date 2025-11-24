import { Component, ComponentRef, EventEmitter, Inject, inject, Input, Output, signal, ViewContainerRef } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { select } from '@ngrx/store';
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
  
  @Input() set aiSchedules(schedules: AISchedule[]) {
    if (schedules) {
      const transformed = this.convertToTreeViewItems([...schedules]);
      this.treeDataSource.set(transformed);
    }
  }

  private translationScope: ProviderScope | undefined;
  
  constructor(  
    private translocoService: TranslocoService,
     @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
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
      const categoryName = item.category || 'uncategorized';
      
      this.translocoService.selectTranslate(`scheduleCategories.${categoryName}`, {}, this.translationScope)
        .pipe(take(1))
        .subscribe(translatedName => {
          if (!groupMap.has(categoryName)) {
            groupMap.set(categoryName, {
              id: `category_${categoryName}`,
              text: translatedName,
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
    });

    const categoryArray = Array.from(groupMap.values());
    // Sort categories alphabetically
    categoryArray.sort((a, b) => a.text.localeCompare(b.text));
    return categoryArray;
  }
}

  


