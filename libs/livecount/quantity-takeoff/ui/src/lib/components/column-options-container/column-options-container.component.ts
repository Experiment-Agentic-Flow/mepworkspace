import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-container',
  templateUrl: './column-options-container.component.html',
  styleUrls: ['./column-options-container.component.scss'],
})
export class ColumnOptionsContainerComponent {
  @Input() visibleColumnsList: { id: string; text: string }[] = [];
  @Input() hiddenColumnsList: { id: string; text: string }[] = [];

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();
  @Output() columnOptionsApplyChanges = new EventEmitter<{ visibleList: { id: string; text: string }[] }>();

  constructor() {}

  onCancelButtonClick() {
    this.columnOptionsPanelClosed.emit();
  }

  addColumnNameToVisibleList(columnName: string) {
    let columnIndex = this.hiddenColumnsList?.findIndex((col) => col.text === columnName);
    let visibleItem = this.hiddenColumnsList.splice(columnIndex, 1);
    this.visibleColumnsList.push(visibleItem[0]);
  }

  addColumnNameToHiddenList(columnName: string) {
    if (this.visibleColumnsList.length > 1) {
      let columnIndex = this.visibleColumnsList?.findIndex((col) => col.text === columnName);
      let hiddenItem = this.visibleColumnsList.splice(columnIndex, 1);
      this.hiddenColumnsList.push(hiddenItem[0]);
    }
  }

  onApplyChanges() {
    this.columnOptionsApplyChanges.emit({ visibleList: [...this.visibleColumnsList] });
    this.columnOptionsPanelClosed.emit();
  }
}
