import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { ModelPropertiesFilterType } from '@hcworkspace/livecount/quantity-takeoff/model';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-manage-property-row',
  templateUrl: './manage-property-row.component.html',
  styleUrls: ['./manage-property-row.component.scss'],
  standalone: false,
})
export class ManagePropertyRowComponent implements OnInit {
  quantityTypes = [
    PropertyType.LengthMeasure,
    PropertyType.AreaMeasure,
    PropertyType.VolumeMeasure,
    PropertyType.Number,
  ];

  @Input() dataSource: PropertyInfo[];
  @Input() allowItemReordering: boolean;
  @Input() showHideColumnCheckbox: boolean;
  @Input() isActiveList: boolean;
  @Input() modelList: ModelPropertiesFilterType[] = [];

  @Output() itemStateChanged = new EventEmitter<string>();
  @Output() columnsReordered = new EventEmitter<PropertyInfo[]>();
  @Output() columnVisibilityChanged = new EventEmitter<PropertyInfo>();
  @Output() modelsSelectionApplied = new EventEmitter<ModelPropertiesFilterType[]>();
  constructor() {}

  ngOnInit() {}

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

  applyModelSelection(models){
    this.modelsSelectionApplied.emit(models)
  }
}
