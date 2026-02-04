import { Component, effect, input, OnInit } from '@angular/core';
import {
  createScrollOptions,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope } from '@jsverse/transloco';

import { AiSchedulesPreviewGridConfig } from './configuration/ai-schedules-preview-grid-config';
import { Assembly, ContentList } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { cloneDeep } from 'lodash';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';

@Component({
  selector: 'mep-ai-schedules-preview-grid',
  templateUrl: './ai-schedules-preview-grid.component.html',
  styleUrls: ['./ai-schedules-preview-grid.component.scss'],
  imports: [
    CommonModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule,
  ],
  standalone: true,
  providers: [{ provide: ContentListManagementApi, useExisting: ContentListManagementApiService }],
})
export class AiSchedulesPreviewGridComponent implements OnInit {
  schedule = input<AISchedule>();

  isSpinnerVisible = false;
  sortedAssemblies: Assembly[] = [];
  gridOptions: MEPGridOptions;
  lists: ContentList[];
  selectedListId: string;
  toolbarItems = [];
  draggedRowIndex = -1;
  translationScope: ProviderScope;

  constructor(
    private gridConfig: AiSchedulesPreviewGridConfig,
    private schedulesFacade: SchedulesFacade
  ) {
    effect(() => {
      const designations = this.schedule()?.designations || [];
      this.gridOptions.dataSource = cloneDeep(designations);
      this.isSpinnerVisible = false;
    });
  }

  ngOnInit(): void {
    this.setupGridOptions();
    this.isSpinnerVisible = false;
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.stateStoring.enabled = false;
    this.gridOptions.onSaving = this.onSaving.bind(this);
  }

  onSaving(e) {
    const change = e.changes[0];
    if (change) {
      const designationId = change.key;
      const newDescription = change.data.description;
      const newKey = change.data.key;
      const scheduleId = this.schedule()?.id;

      if(newKey && designationId && scheduleId) {
        this.isSpinnerVisible = true;
        this.schedulesFacade.aiDesignationsKeyChanged(scheduleId, designationId, newKey);
      }

      if (designationId && newDescription && scheduleId) {
        this.isSpinnerVisible = true;
        this.schedulesFacade.aiDesignationsDescriptionChanged(scheduleId, designationId, newDescription);
      }
    }
  }
}
