import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  effect,
  input,
} from '@angular/core';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import {
  createExtensionMethods,
  createSelectionOptions,
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, CatalogTranslated, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { BehaviorSubject, map } from 'rxjs';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { featureScopeFactory } from '../transloco.scope';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { ActivatedRoute } from '@angular/router';
import { CountLengthCellTemplateExtensionMethods } from '@hcworkspace/hcui/takeoff/shared/ui';
import { WbsCellTemplateExtensions } from '@hcworkspace/hcui/wbs/feature';

@Component({
  selector: 'mep-typical-items-grid',
  templateUrl: './typical-items-grid.component.html',
  styleUrl: './typical-items-grid.component.scss',
  imports: [
    CommonModule,
    SharedUserInterfaceMepGridModule,
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
  ],
  providers: [
    TypicalItemsGridConfig,
    TypicalItemsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TypicalItemsGridComponent implements OnInit, OnDestroy {
  selectedWbsCategory = input<{ id: string; name: string } | undefined>();
  @Output() onItemRemoved: EventEmitter<string[]> = new EventEmitter<string[]>();

  gridOptions: MEPGridOptions;
  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  sourceValues: CatalogTranslated[] = [];
  itemsStorageKey = 'typicals-items';
  alive = true;
  dataSource: DataSource;
  hasItems = true;
  private selectedRows = new BehaviorSubject<EstimateLineItem[]>([]);
  items: EstimateLineItem[];
  isEditTypical: boolean;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private typicalItemsGridConfig: TypicalItemsGridConfig,
    private typicalItemsColumnDefinition: TypicalItemsGridColumnDefinition,
    private translocoService: TranslocoService,
    private estimateTakeoffApi: EstimateTakeoffApi,
    private route: ActivatedRoute
  ) {
    this.items = this.estimateTakeoffApi.getSelectedItems();
    effect(() => {
      this.items = this.estimateTakeoffApi.getSelectedItems();
    });
  }

  ngOnInit() {
    this.isEditTypical = this.route.snapshot.queryParamMap.get('isEditTypicals') === 'true' ? true : false;
    this.configureGrid();
  }

  configureGrid() {
    this.gridOptions = this.typicalItemsGridConfig.getGridOptions();
    this.items.sort((a, b) => new Date(b.metadata.createdDate).getTime() - new Date(a.metadata.createdDate).getTime());

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.items],
      }),
    });

    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';

    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      selectAllMode: 'page',
      allowSelectAll: true,
      showCheckBoxesMode: 'none',
    });
    this.gridOptions.selection.showRowSelector = true;

    const countLengthLookupExtensionMethods: CountLengthCellTemplateExtensionMethods = {
      loadCellLookupData: this.lengthAndCountCellLookupData.bind(this),
    };
    const wbsCellTemplateExtensions: WbsCellTemplateExtensions = {
      isWbsCellHidden: (cell) => {
        return cell.column.dataField.toLowerCase() == this.selectedWbsCategory()?.name.toLocaleLowerCase() },
      isWbsCellReadOnly: (_) => true,
    };
    const combinedExtensionMethods = {
      ...countLengthLookupExtensionMethods,
      ...wbsCellTemplateExtensions
    };

    this.gridOptions.extensionMethods = createExtensionMethods(combinedExtensionMethods);

    this.gridOptions.onContentReady = () => {
      this.dataSource
        .store()
        .totalCount({})
        .then((count) => {
          this.hasItems = count > 0;
        });
    };

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.prepareGridToolBar();
  }

  lengthAndCountCellLookupData = (cell) => {
    const lengthColumn = this.typicalItemsColumnDefinition.length.dataField;
    const countColumn = this.typicalItemsColumnDefinition.count.dataField;
    let quantityToDisplay = null;
    let showAnnotation = false;

    switch (cell.column.name) {
      case lengthColumn:
      case countColumn: {
        [quantityToDisplay, showAnnotation] = this.getCountLengthInfo(cell);
        return {
          cellText: quantityToDisplay,
          showAnnotationIcon: showAnnotation,
        };
      }
    }
  };

  getCountLengthInfo(cellData) {
    let quantityToDisplay = null;
    let shouldDisplayAnnotationIcon = true;

    const currentLineItem: EstimateLineItem = cellData.data;
    const columnName = cellData.column.name;
    const isWithAnnotation = !!currentLineItem.annotationGroupId;

    switch (columnName) {
      case 'count': {
        if (
          AssemblyType.Count === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyCount;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
      case 'length': {
        if (
          AssemblyType.Length === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyLength;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
    }

    const showAnnotation = shouldDisplayAnnotationIcon && isWithAnnotation;

    return [quantityToDisplay, showAnnotation];
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  deleteSelectedRows() {
    const gridInstance = this.mepGrid.dxGrid.instance;
    const selectedItems = gridInstance.getSelectedRowsData();
    const dataSource = gridInstance.getDataSource();
    const store = dataSource.store();
    let selectedItemsIds = [];

    const validAnnotationGroupIds = selectedItems
      .filter((item) => item.annotationGroupId)
      .map((item) => item.annotationGroupId);

    if (this.isEditTypical) {
      selectedItemsIds = this.getIdsForEditTypical(selectedItems, validAnnotationGroupIds);
    } else {
      selectedItemsIds = this.getIdsForCreateTypical(selectedItems, validAnnotationGroupIds);
    }
    selectedItemsIds.forEach((key) => store.remove(key));
    dataSource.reload();
    this.onItemRemoved.emit(selectedItemsIds);
    this.items = this.items.filter((item) => !selectedItemsIds.includes(item.id));
  }

  private getIdsForEditTypical(selectedItems: EstimateLineItem[], validAnnotationGroupIds: string[]): string[] {
    const ids: string[] = [];

    // Get parent item linked to an annotation group
    const selectedLengthItemIds = this.items.filter(
      (item) =>
        item.measureType === ItemMeasureType.Length &&
        validAnnotationGroupIds.includes(item.annotationGroupId) &&
        selectedItems.some((selectedItem) => selectedItem.id === item.id)
    );

    // Add IDs of parent items linked to an annotation group and their automatic fittings
    if (selectedLengthItemIds.length > 0) {
      ids.push(
        ...this.items
          .filter((item) =>
            selectedLengthItemIds.some((lengthItem) => lengthItem.annotationGroupId === item.annotationGroupId)
          )
          .map((item) => item.id)
      );
    }

    // Add IDs of selected items
    ids.push(
      ...this.items
        .filter((item) => selectedItems.some((selectedItem) => selectedItem.id === item.id))
        .map((item) => item.id)
    );

    // remove duplicates if they exist using Set (only needed in edit mode)
    return [...new Set(ids)];
  }

  private getIdsForCreateTypical(selectedItems: EstimateLineItem[], validAnnotationGroupIds: string[]): string[] {
    return this.items
      .filter(
        (item) =>
          validAnnotationGroupIds.includes(item.annotationGroupId) ||
          selectedItems.some((selectedItem) => selectedItem.id === item.id)
      )
      .map((item) => item.id);
  }

  private prepareGridToolBar() {
    this.gridOptions.toolbarOptions.elementAttr = { id: 'typicalItemsGridToolbar' };
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;

    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows.length > 0
                ? this.translocoService.translate('typicals.typicalItems.deleteButtonTooltip')
                : this.translocoService.translate('typicals.typicalItems.disabledDeleteButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedRows();
        },
      },
    ];
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
