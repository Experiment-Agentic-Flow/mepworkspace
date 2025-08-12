import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Component, effect, OnDestroy, OnInit, ViewChild } from '@angular/core';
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

import { AiDesignationsListPreviewGridConfig } from './configuration/ai-designations-list-preview-grid-config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { Assembly, ContentList } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';

@Component({
    selector: 'mep-ai-designations-list-preview-grid',
    templateUrl: './ai-designations-list-preview-grid.component.html',
    styleUrls: ['./ai-designations-list-preview-grid.component.scss'],
    imports: [
        CommonModule,
        SharedUserInterfaceMepSpinnerModule,
        SharedUserInterfaceMepToolbarModule,
        SharedUserInterfaceMepGridModule,
    ],
    providers: [{ provide: ContentListManagementApi, useExisting: ContentListManagementApiService }]
})
export class AiDesignationsListPreviewGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();

  displayListNameToolbarItem: MEPToolbarItem = {
    location: 'before',
  };

  hasNoLists: boolean;
  hasAssemblies = false;
  isSpinnerVisible = false;
  sortedAssemblies: Assembly[] = [];
  gridOptions: MEPGridOptions;
  lists: ContentList[];
  selectedListId: string;
  toolbarItems = [];
  draggedRowIndex = -1;
  translationScope: ProviderScope;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: AiDesignationsListPreviewGridConfig,
    private aiDesignationsFacade: AiDesignationsFacade,
  ) {
    effect(() => {
      const aiSchedules = this.aiDesignationsFacade.aiSchedules();

      let designations = [];

      aiSchedules.forEach((schedule) => {
        if (schedule.drawingId == this.aiDesignationsFacade.aiSelectedDrawing()?.id) {
         designations = [...schedule.designations];
        }
        
      });
      this.gridOptions.dataSource = designations;
    });
  }

  ngOnInit(): void {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.stateStoring.enabled = false;
  }

  createDisplayListNameToolbarItem = (item: Partial<MEPToolbarItem>): MEPToolbarItem => {
    return { ...this.displayListNameToolbarItem, ...item };
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
 
  displayListName() {
  }

  

  
}
