import {
  afterNextRender,
  Component,
  EventEmitter,
  inject,
  Injector,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxListModule, DxScrollViewModule, DxTooltipModule, DxListComponent } from 'devextreme-angular';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import { FilterableItem, FilterCategoryType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MultiSelectDropdownComponent } from '../multi-select-dropdown/multi-select-dropdown.component';
import DataSource from 'devextreme/data/data_source';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-manage-property-row',
  templateUrl: './manage-property-row.component.html',
  styleUrls: ['./manage-property-row.component.scss'],
  imports: [
    CommonModule,
    TranslocoModule,
    DxListModule,
    DxScrollViewModule,
    DxTooltipModule,
    MultiSelectDropdownComponent,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class ManagePropertyRowComponent implements OnChanges {
  readonly FilterCategoryType = FilterCategoryType;
  quantityTypes = [
    PropertyType.LengthMeasure,
    PropertyType.AreaMeasure,
    PropertyType.VolumeMeasure,
    PropertyType.Number,
    PropertyType.Count,
  ];

  private readonly injector = inject(Injector);
  @ViewChild(DxListComponent) private dxListComponent!: DxListComponent;
  @ViewChildren(MultiSelectDropdownComponent) dropdowns!: QueryList<MultiSelectDropdownComponent>;
  @Input() dataSource: PropertyInfo[];
  listDataSource: PropertyInfo[] | DataSource;
  @Input() allowItemReordering: boolean;
  @Input() showHideColumnCheckbox: boolean;
  @Input() isActiveList: boolean;
  /** Delegates scrolling to an ancestor container instead of the dx-list's own scroll view (e.g. merge conflict modal). */
  @Input() disableListScrolling = false;
  @Input() modelList: FilterableItem[] = [];
  @Input() propertySetsList: FilterableItem[] = [];
  @Input() propertyTypesList: FilterableItem[] = [];

  @Output() itemStateChanged = new EventEmitter<string>();
  @Output() columnsReordered = new EventEmitter<PropertyInfo[]>();
  @Output() columnVisibilityChanged = new EventEmitter<PropertyInfo>();
  @Output() filterSelectionApplied = new EventEmitter<FilterableItem[]>();

  readonly isCustomProperty = (property: PropertyInfo): boolean => {
    return property.propertyOrigin === PropertyOrigin.Custom;
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataSource'] || changes['isActiveList']) {
      if (this.listDataSource instanceof DataSource) {
        this.listDataSource.dispose();
      }
      this.listDataSource = this.isActiveList
        ? new DataSource({ store: this.dataSource ?? [], paginate: false })
        : this.dataSource;
    }
  }

  handleDropdownOpen(openedDropdown: MultiSelectDropdownComponent): void {
    // Close all other dropdowns when one opens
    this.dropdowns.forEach((dropdown) => {
      if (dropdown !== openedDropdown && dropdown.dropdownOpen) {
        dropdown.close();
      }
    });
  }
  emitItemStateChange(itemId) {
    this.itemStateChanged.emit(itemId);
  }

  captureItemForDrag: DxoItemDraggingProperties['onDragStart'] = (e) => {
    e.itemData = e.fromData[e.fromIndex];
  };

  insertItemAtPosition: DxoItemDraggingProperties['onAdd'] = (e) => {
    e.toData.splice(e.toIndex, 0, e.itemData);
  };

  removeItemFromSource: DxoItemDraggingProperties['onRemove'] = (e) => {
    e.fromData.splice(e.fromIndex, 1);
  };

  // This handler is bound inside an @if (allowItemReordering) block in the template,
  // so it is only ever invoked when allowItemReordering is enabled.
  handleColumnReordering: DxoItemDraggingProperties['onReorder'] = (e) => {
    // Capture current scroll position before reorder
    const scrollPosition = this.dxListComponent?.instance?.scrollTop();
    this.removeItemFromSource(e as DxSortableTypes.RemoveEvent);
    this.insertItemAtPosition(e as DxSortableTypes.AddEvent);
    this.columnsReordered.emit(this.dataSource);
    this.restoreScrollPosition(scrollPosition);
  };

  toggleColumnVisibility(property: PropertyInfo) {
    property.isHidden = !property.isHidden;
    this.columnVisibilityChanged.emit(property);
  }

  handleSelectionApplied(selectedItems) {
    this.filterSelectionApplied.emit(selectedItems);
  }

  scrollToBottom(): void {
    if (!this.dataSource?.length) {
      return;
    }
    afterNextRender(
      () => {
        this.dxListComponent?.instance?.scrollToItem(this.dataSource.length - 1);
      },
      { injector: this.injector }
    );
  }

  private restoreScrollPosition(scrollPosition: number | undefined): void {
    if (scrollPosition == null) {
      return;
    }
    afterNextRender(
      () => {
        this.dxListComponent?.instance?.scrollTo(scrollPosition);
      },
      { injector: this.injector }
    );
  }
}
