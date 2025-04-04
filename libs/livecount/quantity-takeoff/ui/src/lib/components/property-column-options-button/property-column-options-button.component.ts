import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-button',
  templateUrl: './property-column-options-button.component.html',
  styleUrls: ['./property-column-options-button.component.scss'],
  standalone: false
})
export class ColumnOptionsButtonComponent {
  @Input() activeColumnsList: string[];
  @Input() inactiveColumnsList: string[];

  @Output() columnOptionsApplyChanges = new EventEmitter<{ activeList: string[] }>();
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

  onColumnOptionsApplyChanges(changes: { activeList: string[] }) {
    this.showColumnOptionsModal = false;
    this.columnOptionsApplyChanges.emit(changes);
  }
}
