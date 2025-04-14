import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyColumnOptionsType } from '@hcworkspace/livecount/quantity-takeoff/model';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-property-column-options-row',
  templateUrl: './property-column-options-row.component.html',
  styleUrls: ['./property-column-options-row.component.scss'],
  standalone: false
})
export class PropertyColumnOptionsRowComponent implements OnInit {
  @Input() dataSource: PropertyColumnOptionsType[];
  @Input() enableDragging: boolean;
  @Input() imageSrc: string;

  @Output() onItemButtonClick = new EventEmitter<string>();
  @Output() reorderedColumns = new EventEmitter<{ List: PropertyColumnOptionsType[] }>();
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
      this.reorderedColumns.emit({
        List: this.dataSource
      });
    }
  };
}
