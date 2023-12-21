import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-container',
  templateUrl: './column-options-container.component.html',
  styleUrls: ['./column-options-container.component.scss'],
})
export class ColumnOptionsContainerComponent {
  @Input() visibleColumnsList: { name: string; caption: string }[] = [];
  @Input() hiddenColumnsList: { name: string; caption: string }[] = [];

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();
  @Output() columnOptionsApplyChanges = new EventEmitter<{ visibleList: { name: string; caption: string }[] }>();

  constructor() {}

  onCancelButtonClick() {
    this.columnOptionsPanelClosed.emit();
  }

  addColumnNameToVisibleList(columnName: string) {
    let columnIndex = this.hiddenColumnsList?.findIndex((col) => col.caption === columnName);
    let visibleItem = this.hiddenColumnsList.splice(columnIndex, 1);
    this.visibleColumnsList.push(visibleItem[0]);
  }

  addColumnNameToHiddenList(columnName: string) {
    if (this.visibleColumnsList.length > 1) {
      let columnIndex = this.visibleColumnsList?.findIndex((col) => col.caption === columnName);
      let hiddenItem = this.visibleColumnsList.splice(columnIndex, 1);
      this.hiddenColumnsList.push(hiddenItem[0]);
    }
  }

  onApplyChanges() {
    this.columnOptionsApplyChanges.emit({ visibleList: [...this.visibleColumnsList] });
    this.columnOptionsPanelClosed.emit();
  }
}
