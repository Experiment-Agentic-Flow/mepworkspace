import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Component, effect, input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  createScrollOptions,
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  SharedUserInterfaceMepToolbarModule,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ProviderScope } from '@jsverse/transloco';
import { Subject } from 'rxjs';

import { AiDesignationsPreviewGridConfig } from './configuration/ai-designations-preview-grid-config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { AISchedule, Assembly, ContentList } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';
import { cloneDeep } from 'lodash';

@Component({
    selector: 'mep-ai-designations-preview-grid',
    templateUrl: './ai-designations-preview-grid.component.html',
    styleUrls: ['./ai-designations-preview-grid.component.scss'],
    imports: [
        CommonModule,
        SharedUserInterfaceMepSpinnerModule,
        SharedUserInterfaceMepToolbarModule,
        SharedUserInterfaceMepGridModule,
    ],
    standalone: true,
    providers: [{ provide: ContentListManagementApi, useExisting: ContentListManagementApiService }]
})
export class AiDesignationsPreviewGridComponent implements OnInit {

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
    private gridConfig: AiDesignationsPreviewGridConfig,
    private aiDesignationsFacade: AiDesignationsFacade,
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
      const scheduleId = this.schedule()?.id;

      if (designationId && newDescription && scheduleId) {
        this.isSpinnerVisible = true;
        this.aiDesignationsFacade.aiDesignationsDescriptionChanged(scheduleId, designationId, newDescription);
        
      }
      
    }
  }

}
