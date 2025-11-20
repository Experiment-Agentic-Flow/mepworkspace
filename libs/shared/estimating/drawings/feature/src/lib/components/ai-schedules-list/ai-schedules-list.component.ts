import { Component, ComponentRef, EventEmitter, inject, Input, Output, signal, ViewContainerRef } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { select } from '@ngrx/store';

@Component({
  selector: 'mep-ai-schedules-list',
  templateUrl: './ai-schedules-list.component.html',
  styleUrl: './ai-schedules-list.component.scss',
  standalone: false,
})
export class AiSchedulesListComponent {
  treeDataSource = signal<any[]>([]);
  
 @Input() set aiSchedules(schedules: AISchedule[]) {
    if (schedules) {
      const transformed = this.convertToTreeViewItems(schedules);
      this.treeDataSource.set(transformed);
    }
  }

  
  constructor() {

  }

   // 1. Force nodes to stay open
  preventCollapse(e: any) {
    e.cancel = true;
  }

  convertToTreeViewItems(schedules: AISchedule[]) {
    const groupMap = new Map<string, any>();

    schedules.forEach(item => {
      const catName = item.category || 'Uncategorized';
      
      if (!groupMap.has(catName)) {
        groupMap.set(catName, {
          id: `category_${catName}`,
          text: catName.toUpperCase(),
          expanded: true,
          selected: true,
          items: []
        });
      }

      groupMap.get(catName).items.push({
        id: item.id,
        text: item.name,
        data: item // Store original data
      });
    });

    return Array.from(groupMap.values());
  }
}

  


