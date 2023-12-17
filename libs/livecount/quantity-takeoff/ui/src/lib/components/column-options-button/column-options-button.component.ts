import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-button',
  templateUrl: './column-options-button.component.html',
  styleUrls: ['./column-options-button.component.scss'],
})
export class ColumnOptionsButtonComponent {
  @Input() visibleColumnsList: string[];
  @Input() hiddenColumnsList: string[];

  @Output() columnOptionsApplyChanges = new EventEmitter<{visibleList: string[]}>();
  @Output() columnOptionsPanelClosed = new EventEmitter<void>();

  showColumnOptionsModal = false;

  constructor() {}

  showColumnOptionsPopup() {
    this.showColumnOptionsModal = true;
  }

  onColumnOptionsPanelClose() {
    this.showColumnOptionsModal = false;
    this.columnOptionsPanelClosed.emit();
  }

  onColumnOptionsApplyChanges(changes: {visibleList: string[]}) {
    this.showColumnOptionsModal = false;
    this.columnOptionsPanelClosed.emit();
    this.columnOptionsApplyChanges.emit(changes);
  }
}
