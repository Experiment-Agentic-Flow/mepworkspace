import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-column-options-row',
  templateUrl: './column-options-row.component.html',
  styleUrls: ['./column-options-row.component.scss'],
  standalone: false
})
export class ColumnOptionsRowComponent implements OnInit {
  @Input() id: string;
  @Input() dataSource: { id: string; text: string }[];
  @Input() enableDragging: boolean;
  @Input() imageSrc: string;

  @Output() onItemButtonClick = new EventEmitter<string>();
  @Output() reorderedColumns = new EventEmitter<{ List: { id: string; text: string }[] }>();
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
