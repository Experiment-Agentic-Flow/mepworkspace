import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { lastValueFrom, map, Observable, take } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { featureScopeFactory } from '../transloco.scope';
import { WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { FormsModule } from '@angular/forms';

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
    FormsModule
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
export class WorkBreakdownQuantityGridComponent implements OnInit, OnChanges, OnDestroy {
  @Output() onCategoryChanged: EventEmitter<{ id: string; name: string; }> = new EventEmitter<{ id: string; name: string; }>();
  @Output() onWbsTagListUpdated: EventEmitter<WbsTagForTypical> = new EventEmitter<WbsTagForTypical>();
  @Input() wbsTagsList: WbsTagForTypical[];
  @Input() selectedCategory: { id: string; name: string };

  gridOptions: MEPGridOptions;
  tagsList: any[] = [];
  workBreakdownStorageKey = 'typicals-panel';
  wbsCategories: { id: string; name: string }[];
  selectedCategoryId: string;
  estimateWbsTreeList: WorkBreakdownTree[];
  selectedValue:{ id: string; name: string };
  alive = true;

  constructor(
    private typicalWbsGridConfig: TypicalWbsGridConfig,
    private hcuiWbsApi: HcuiWbsApi,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private translocoService: TranslocoService
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$.subscribe((estimateWbsTreeList) => {
      this.estimateWbsTreeList = estimateWbsTreeList;
      this.wbsCategories = estimateWbsTreeList.map((category) => ({
        id: category.id,
        name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
      }));
      this.wbsCategories.sort((a, b) => a.name.localeCompare(b.name));
    });

    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
  }

  ngOnInit(): void {
    this.setSelectedValue();
    this.changeCategory(this.selectedValue);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedCategory.currentValue) {
      this.setSelectedValue();
      this.changeCategory(this.selectedValue);
  }
}

  setSelectedValue() {
    this.selectedValue = this.wbsCategories?.find(category => category.id === this.selectedCategory?.id);
  }

  changeCategory(value: { id: string; name: string; }) {
    this.selectedCategoryId = value.id;
    this.updateDataSource();

    const category = { id: value.id, name: this.estimateWbsTreeList.find(item => item.id === value.id).name };
    this.onCategoryChanged.emit(category);
  }

  onSaved(event: any) {
    this.onWbsTagListUpdated.emit(<WbsTagForTypical>event.changes[0].data);
  }

  private updateDataSource() {
    this.getTagsList(this.selectedCategoryId);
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
      this.gridOptions.onSaved = (event) => this.onSaved(event);
    }
  }

  private getTagsList(categoryId) {
    lastValueFrom(
      this.hcuiWbsApi.wbsNodesList$.pipe(
        take(1),
        map((nodes) => nodes.filter((node) => node.treeId === categoryId)),
        map((customerWbsNodes) => {
          let tags: WbsTagForTypical[] = customerWbsNodes.map((tag) => ({
            id: tag.id,
            name: tag.nodeName,
            quantity: 0,
          }));

          const mergedTags = tags.map((tag) => {
            const inputTag = this.wbsTagsList.find((t) => t.id === tag.id);
            return inputTag ? { ...tag, quantity: inputTag.quantity } : tag;
          });

          const sortedTags = mergedTags.sort((a, b) => a.name.localeCompare(b.name));
          this.tagsList = sortedTags;
          return sortedTags ;
        })
      )
    );
  }

  ngOnDestroy(): void {
      this.alive = false;
  }
}
