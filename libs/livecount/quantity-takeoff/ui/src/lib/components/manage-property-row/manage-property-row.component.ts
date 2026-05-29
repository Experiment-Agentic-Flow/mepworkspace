import { Component, EventEmitter, Input, Output, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxListModule, DxScrollViewModule, DxTooltipModule } from 'devextreme-angular';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { FilterableItem, FilterCategoryType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MultiSelectDropdownComponent } from '../multi-select-dropdown/multi-select-dropdown.component';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-manage-property-row',
  templateUrl: './manage-property-row.component.html',
  styleUrls: ['./manage-property-row.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    DxListModule,
    DxScrollViewModule,
    DxTooltipModule,
    MultiSelectDropdownComponent,
  ],
})
export class ManagePropertyRowComponent {
  readonly FilterCategoryType = FilterCategoryType;
  quantityTypes = [
    PropertyType.LengthMeasure,
    PropertyType.AreaMeasure,
    PropertyType.VolumeMeasure,
    PropertyType.Number,
    PropertyType.Count,
  ];

  @ViewChildren(MultiSelectDropdownComponent) dropdowns!: QueryList<MultiSelectDropdownComponent>;
  @Input() dataSource: PropertyInfo[];
  @Input() allowItemReordering: boolean;
  @Input() showHideColumnCheckbox: boolean;
  @Input() isActiveList: boolean;
  @Input() modelList: FilterableItem[] = [];
  @Input() propertySetsList: FilterableItem[] = [];
  @Input() propertyTypesList: FilterableItem[] = [];

  @Output() itemStateChanged = new EventEmitter<string>();
  @Output() columnsReordered = new EventEmitter<PropertyInfo[]>();
  @Output() columnVisibilityChanged = new EventEmitter<PropertyInfo>();
  @Output() filterSelectionApplied = new EventEmitter<FilterableItem[]>();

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

  handleColumnReordering: DxoItemDraggingProperties['onReorder'] = (e) => {
    this.removeItemFromSource(e as DxSortableTypes.RemoveEvent);
    this.insertItemAtPosition(e as DxSortableTypes.AddEvent);
    if (this.allowItemReordering) {
      this.columnsReordered.emit(this.dataSource);
    }
  };

  toggleColumnVisibility(property: PropertyInfo) {
    property.isHidden = !property.isHidden;
    this.columnVisibilityChanged.emit(property);
  }

  handleSelectionApplied(selectedItems) {
    this.filterSelectionApplied.emit(selectedItems);
  }
}
