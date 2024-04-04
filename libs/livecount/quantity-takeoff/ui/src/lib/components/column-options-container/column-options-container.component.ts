import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-container',
  templateUrl: './column-options-container.component.html',
  styleUrls: ['./column-options-container.component.scss'],
})
export class ColumnOptionsContainerComponent implements OnInit {
  @Input() visibleColumnsList: { id: string; text: string }[] = [];
  @Input() hiddenColumnsList: { id: string; text: string }[] = [];

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();
  @Output() columnOptionsApplyChanges = new EventEmitter<{
    visibleList: { id: string; text: string }[];
    reorderedColumn?: string[];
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
      console.log('this.fixedVisibleColumnsList', this.fixedVisibleColumnsList);
    } else {
      this.draggableVisibleColumnsList.splice(
        this.draggableVisibleColumnsList?.findIndex((col) => col.text === columnName),
        1
      );
      console.log('this.draggableVisibleColumnsList', this.draggableVisibleColumnsList);
    }
  }

  onApplyChanges() {
    console.log('onApplyChanges', this.visibleColumnsList, this.reorderedColumn);
    this.columnOptionsApplyChanges.emit({
      visibleList: [...this.visibleColumnsList],
      reorderedColumn: this.reorderedColumn,
    });
    this.columnOptionsPanelClosed.emit();
  }

  reorderedColumnDetails(details: {columnName: string, List:{ id: string; text: string }[]}) {
    if (!this.reorderedColumn.includes(details.columnName)) {
      this.reorderedColumn.push(details.columnName);
    }
    this.visibleColumnsList = details.List;
  }
}
