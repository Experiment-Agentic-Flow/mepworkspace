import { CUSTOM_ELEMENTS_SCHEMA, Component, Input, OnChanges, OnInit } from '@angular/core';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { lastValueFrom, map, take } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { featureScopeFactory } from '../transloco.scope';

@Component({
  selector: 'mep-work-breakdown-quantity-grid',
  templateUrl: './work-breakdown-quantity-grid.component.html',
  styleUrls: ['./work-breakdown-quantity-grid.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    SharedUserInterfaceMepGridModule,
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    NgSelectModule,
  ],
  providers: [
    TypicalWbsGridConfig,
    WorkBreakdownQuantityGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class WorkBreakdownQuantityGridComponent implements OnInit, OnChanges {
  gridOptions: MEPGridOptions;
  tagsList: any[] = [];
  selectedCategory: string;
  workBreakdownStorageKey = 'typicals-panel';
  wbsList: { id: string; name: string }[];
  selectedCategoryId: string;

  constructor(
    private typicalWbsGridConfig: TypicalWbsGridConfig,
    private hcuiWbsApi: HcuiWbsApi,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private translocoService: TranslocoService
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$.subscribe((estimateWbsTreeList) => {
      this.wbsList = estimateWbsTreeList.map((category) => ({
        id: category.id,
        name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
      }));
      this.wbsList = this.wbsList.sort((a, b) => a.name.localeCompare(b.name));
    });

    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
  }

  ngOnInit() {
    this.updateDataSource();
  }

  ngOnChanges(): void {
    this.updateDataSource();
  }

  private updateDataSource() {
    this.getTagsList(this.selectedCategory);
    if (this.gridOptions) {
      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.tagsList,
        }),
      });

      this.gridOptions.editing.mode = 'cell';
      this.gridOptions.repaintChangesOnly = true;
      this.gridOptions.scrolling.showScrollbar = 'onHover';
      this.gridOptions.scrolling.rowRenderingMode = 'virtual';
      this.gridOptions.scrolling.mode = 'virtual';
    }
  }

  private getTagsList(categoryId) {
    lastValueFrom(
      this.hcuiWbsApi.wbsNodesList$.pipe(
        take(1),
        map((nodes) => nodes.filter((node) => node.treeId === categoryId)),
        map((customerWbsNodes) => {
          let tags: { id: string; name: string; forestId: string; treeId: string; quantity: number }[] =
            customerWbsNodes.map((tag) => ({
              id: tag.id,
              name: tag.nodeName,
              forestId: tag.forestId,
              treeId: tag.treeId,
              quantity: 0,
            }));

          tags = tags.sort((a, b) => a.name.localeCompare(b.name));
          this.tagsList = tags;
          return tags;
        })
      )
    );
  }

  changeCategory(value: { id: string; name: string }) {
    this.selectedCategoryId = value.id;
  }
}
