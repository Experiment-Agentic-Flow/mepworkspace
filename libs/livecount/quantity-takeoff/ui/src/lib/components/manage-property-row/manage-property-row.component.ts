import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';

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
    PropertyType.AngleMeasure,
    PropertyType.MassMeasure,
    PropertyType.IntValue,
    PropertyType.DoubleValue,
  ];

  @Input() dataSource: PropertyInfo[];
  @Input() enableDragging: boolean;
  @Input() showHideColumnCheckbox: boolean;
  @Input() isActiveList: boolean;

  @Output() onItemButtonClick = new EventEmitter<string>();
  @Output() reorderedColumns = new EventEmitter<PropertyInfo[]>();
  @Output() hideColumn = new EventEmitter<PropertyInfo>();
  constructor() {}

  ngOnInit() {}

  onRowButtonClick(columnName) {
    this.onItemButtonClick.emit(columnName);
  }

  onDragStart: DxoItemDraggingProperties['onDragStart'] = (e) => {
    e.itemData = e.fromData[e.fromIndex];
  };

  onAdd: DxoItemDraggingProperties['onAdd'] = (e) => {
    e.toData.splice(e.toIndex, 0, e.itemData);
  };

  onRemove: DxoItemDraggingProperties['onRemove'] = (e) => {
    e.fromData.splice(e.fromIndex, 1);
  };

  onReorder: DxoItemDraggingProperties['onReorder'] = (e) => {
    this.onRemove(e as DxSortableTypes.RemoveEvent);
    this.onAdd(e as DxSortableTypes.AddEvent);
    if (this.enableDragging) {
      this.reorderedColumns.emit(this.dataSource);
    }
  };

  onHideCheckboxClick(property: PropertyInfo) {
    property.isHidden = !property.isHidden;
    this.hideColumn.emit(property);
  }
}
