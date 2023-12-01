import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-container',
  templateUrl: './column-options-container.component.html',
  styleUrls: ['./column-options-container.component.scss'],
})
export class ColumnOptionsContainerComponent {
  @Input() visibleColumnsList: string[];
  @Input() hiddenColumnsList: string[];

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();

  constructor(){}

  onCancelButtonClick() {
    this.columnOptionsPanelClosed.emit();
  }
}
