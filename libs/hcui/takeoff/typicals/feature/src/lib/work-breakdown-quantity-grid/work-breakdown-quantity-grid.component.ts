import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { CreateWbsTagComponent } from '@hcworkspace/hcui/wbs/feature';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { lastValueFrom, map, take } from 'rxjs';
import { featureScopeFactory } from '../transloco.scope';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';

@Component({
  selector: 'mep-work-breakdown-quantity-grid',
  templateUrl: './work-breakdown-quantity-grid.component.html',
  styleUrls: ['./work-breakdown-quantity-grid.component.scss'],
  imports: [
    SharedUserInterfaceMepGridModule,
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    NgSelectModule,
    FormsModule,
    CreateWbsTagComponent,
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
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class WorkBreakdownQuantityGridComponent implements OnInit, OnChanges {
  @Output() onCategoryChanged: EventEmitter<{ id: string; name: string }> = new EventEmitter<{
    id: string;
    name: string;
  }>();
  @Output() onWbsTagListUpdated: EventEmitter<WbsTagForTypical> = new EventEmitter<WbsTagForTypical>();
  @Input() wbsTagsList?: WbsTagForTypical[];
  @Input() selectedCategory?: { id: string; name: string };

  private readonly destroyRef = inject(DestroyRef);
  private readonly typicalWbsGridConfig = inject(TypicalWbsGridConfig);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly translocoService = inject(TranslocoService);

  gridOptions!: MEPGridOptions;
  tagsList: any[] = [];
  wbsCategories!: { id: string; name: string }[];
  selectedCategoryId!: string;
  estimateWbsTreeList!: WorkBreakdownTree[];
  selectedValue: { id: string; name: string } = <any>{};
  isCreateWbsPopupVisible = signal(false);

  ngOnInit() {
    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateWbsTreeList) => {
      this.estimateWbsTreeList = estimateWbsTreeList;
      this.wbsCategories = estimateWbsTreeList.map((category) => ({
        id: category.id,
        name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
      }));
      this.wbsCategories.sort((a, b) => a.name.localeCompare(b.name));
    });
    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
    this.gridOptions.noDataText = '';
    this.gridOptions.onSaved = (event) => this.onSaved(event);

    this.hcuiWbsApi.createNodeSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.selectedCategoryId) {
        this.updateDataSource();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
    if (changes['selectedCategory']?.currentValue && changes['wbsTagsList']?.currentValue) {
      this.selectedCategoryId = this.selectedCategory.id;
      this.updateDataSource();
    }
  }

  changeCategory(value: { id: string; name: string }) {
    this.selectedCategoryId = value.id;
    this.updateDataSource();

    const category = { id: value.id, name: this.estimateWbsTreeList.find((item) => item.id === value.id).name };
    this.onCategoryChanged.emit(category);
  }

  onEditorPreparing = (evt) => {
    if (evt.parentType === 'dataRow') {
      evt.editorOptions.onFocusOut = function (e: any) {
        if (evt.component.hasEditData()) {
          evt.component.saveEditData();
        }
      };
    }
  };

  onSaved(event: any) {
    this.onWbsTagListUpdated.emit(<WbsTagForTypical>event.changes[0].data);
  }

  private updateDataSource() {
    this.getTagsList(this.selectedCategoryId).then((tags) => {
      this.tagsList = tags;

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
        this.gridOptions.onEditorPreparing = this.onEditorPreparing.bind(this);
      }
    });
  }

  private getTagsList(categoryId) {
    return lastValueFrom(
      this.hcuiWbsApi.allWbsNodesList$.pipe(
        take(1),
        map((nodes) => nodes.filter((node) => node.treeId === categoryId)),
        map((customerWbsNodes) => {
          let tags: WbsTagForTypical[] = customerWbsNodes.map((tag) => ({
            id: tag.id,
            name: tag.nodeName,
            quantity: 0,
            deleted: tag.deleted,
          }));

          let filteredTags: WbsTagForTypical[];

          if (this.wbsTagsList) {
            const mergedTags: WbsTagForTypical[] = tags.map((tag) => {
              const inputTag = this.wbsTagsList.find((t) => t.id === tag.id);
              return inputTag ? { ...tag, quantity: inputTag.quantity } : tag;
            });

            // displayed only the wbs tags which were deleted, but have quantity assigned or
            // the wbs tags which were not deleted and have quantity assigned or not
            filteredTags = mergedTags.filter(
              (tag) => (tag.quantity > 0 && tag.deleted === true) || (tag.quantity >= 0 && !tag.deleted)
            );
          } else {
            // when we are in the create mode, we display all the wbs tags which were not deleted
            filteredTags = tags.filter((tag) => !tag.deleted);
          }

          return filteredTags;
        })
      )
    );
  }

  openCreateTagPopup(): void {
    this.hcuiWbsApi.categoryWbsTagId.set(this.selectedCategoryId);
    this.isCreateWbsPopupVisible.set(true);
  }

  closeCreateTagPopup(): void {
    this.isCreateWbsPopupVisible.set(false);
  }
}
