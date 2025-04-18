import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { DxSortableTypes } from 'devextreme-angular/ui/sortable';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

type DxoItemDraggingProperties = DxSortableTypes.Properties;

@Component({
  selector: 'mep-manage-property-row',
  templateUrl: './manage-property-row.component.html',
  styleUrls: ['./manage-property-row.component.scss'],
  standalone: false,
})
export class ManagePropertyRowComponent implements OnInit {
  @Input() dataSource: PropertyInfo[];
  @Input() enableDragging: boolean;
  @Input() enableHideColumn: boolean;
  @Input() imageSrc: string;

  @Output() onItemButtonClick = new EventEmitter<string>();
  @Output() reorderedColumns = new EventEmitter<{ List: PropertyInfo[] }>();
  @Output() hideColumn= new EventEmitter<PropertyInfo>();
  constructor() {}

  isHovered = false;

  ngOnInit() {
    // let list = document.getElementById("PropertyList");
    // list.onmouseenter = (event) => {
    //   this.isHovered = true;
    //   console.log('Mouse entered, isHovered:', this.isHovered);
    // };

    // Add mouseleave event listener (optional for cleanup)
    // this.propertyListTemplate.itemTemplate.nativeElement.addEventListener('mouseleave', () => {
    //   this.isHovered = false;
    //   console.log('Mouse left, isHovered:', this.isHovered);
    // });

  }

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
        List: this.dataSource,
      });
    }
  };

  onHideCheckboxClick(property: PropertyInfo) {
    console.log('Hide checkbox clicked', property);
    property.isHidden = !property.isHidden;
    this.hideColumn.emit(property);
  }
}
