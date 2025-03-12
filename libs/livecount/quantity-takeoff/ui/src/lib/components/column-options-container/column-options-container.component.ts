import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-container',
  templateUrl: './column-options-container.component.html',
  styleUrls: ['./column-options-container.component.scss'],
  standalone: false
})
export class ColumnOptionsContainerComponent implements OnInit {
  @Input() visibleColumnsList: { id: string; text: string }[] = [];
  @Input() hiddenColumnsList: { id: string; text: string }[] = [];

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();
  @Output() columnOptionsApplyChanges = new EventEmitter<{
    visibleList: { id: string; text: string }[];
  }>();

  reorderedColumn: string[] = [];
  fixedVisibleColumnsList: { id: string; text: string }[] = [];
  draggableVisibleColumnsList: { id: string; text: string }[] = [];
  fixedColumns = ['Item Type', 'Item Description'];

  constructor() {}
  ngOnInit() {
    if (this.visibleColumnsList.length > 0) {
      this.fixedVisibleColumnsList = this.visibleColumnsList.filter((col) => this.fixedColumns.includes(col.text));
      this.draggableVisibleColumnsList = this.visibleColumnsList.filter(
        (col) => this.fixedColumns.indexOf(col.text) === -1
      );
    }
  }

  onCancelButtonClick() {
    this.columnOptionsPanelClosed.emit();
  }

  addColumnNameToVisibleList(columnName: string) {
    let columnIndex = this.hiddenColumnsList?.findIndex((col) => col.text === columnName);
    let visibleItem = this.hiddenColumnsList.splice(columnIndex, 1);
    this.visibleColumnsList.push(visibleItem[0]);
    this.addColumnsToFixedAndDraggableList(columnName);
  }

  addColumnNameToHiddenList(columnName: string) {
    if (this.visibleColumnsList.length > 1) {
      this.removeColumnNameFromOtherVisibleList(columnName);
      let columnIndex = this.visibleColumnsList?.findIndex((col) => col.text === columnName);
      let hiddenItem = this.visibleColumnsList.splice(columnIndex, 1);
      this.hiddenColumnsList.push(hiddenItem[0]);
    }
  }

  addColumnsToFixedAndDraggableList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedVisibleColumnsList.push(this.visibleColumnsList.find((col) => col.text === columnName));
    } else {
      this.draggableVisibleColumnsList.push(this.visibleColumnsList.find((col) => col.text === columnName));
    }
  }

  removeColumnNameFromOtherVisibleList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedVisibleColumnsList.splice(
        this.fixedVisibleColumnsList?.findIndex((col) => col.text === columnName),
        1
      );
    } else {
      this.draggableVisibleColumnsList.splice(
        this.draggableVisibleColumnsList?.findIndex((col) => col.text === columnName),
        1
      );
    }
  }

  onApplyChanges() {
    this.columnOptionsApplyChanges.emit({
      visibleList: [...this.visibleColumnsList],
    });
    this.columnOptionsPanelClosed.emit();
  }

  reorderedColumnDetails(details: { List: { id: string; text: string }[] }) {
    this.visibleColumnsList = [...this.fixedVisibleColumnsList, ...details.List];
  }
}
