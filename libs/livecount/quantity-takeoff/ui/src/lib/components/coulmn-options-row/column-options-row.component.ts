import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-column-options-row',
  templateUrl: './column-options-row.component.html',
  styleUrls: ['./column-options-row.component.scss'],
})
export class ColumnOptionsRowComponent implements OnInit {
  @Input() id: string;
  @Input() columnDetails: { id: string; text: string }[];
  @Input() imageSrc: string;
  @Input() fixedVisibleColumnsList: { id: string; text: string }[];

  @Output() onItemButtonClick = new EventEmitter<string>();
  @Output() reorderedColumn = new EventEmitter<{ columnName: string; List: { id: string; text: string }[] }>();
  constructor() {}

  ngOnInit() {}

  onRowButtonClick(columnName) {
    console.log('onRowButtonClick', columnName);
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
    console.log('onReorder', e);
    this.onRemove(e as DxSortableTypes.RemoveEvent);
    this.onAdd(e as DxSortableTypes.AddEvent);
    if (this.id === 'visibleColumnList') {
      this.reorderedColumn.emit({
        columnName: e.itemData.id,
        List: this.fixedVisibleColumnsList
          ? [...this.fixedVisibleColumnsList, ...this.columnDetails]
          : this.columnDetails,
      });
    }
  };
}
