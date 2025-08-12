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
import { Assembly, ContentList } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';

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

  designations = input<Designation[]>();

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
  ) {
    effect(() => {
      this.gridOptions.dataSource = this.designations() || [];
    });
  }

  ngOnInit(): void {
    this.setupGridOptions();
    this.gridOptions.dataSource = this.designations() || [];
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

}
