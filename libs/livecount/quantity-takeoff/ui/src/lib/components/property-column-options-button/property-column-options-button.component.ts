import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-property-column-options-button',
  templateUrl: './property-column-options-button.component.html',
  styleUrls: ['./property-column-options-button.component.scss'],
  standalone: false
})
export class PropertyColumnOptionsButtonComponent {
  @Input() activeColumnsList: string[];
  @Input() inactiveColumnsList: string[];

  @Output() propertyColumnOptionsApplyChanges = new EventEmitter<{ activeList: string[] }>();
  @Output() propertyColumnOptionsPanelClosed = new EventEmitter<void>();

  showPropertyColumnOptionsModal = false;

  constructor() {}

  showPropertyColumnOptionsPopup() {
    this.showPropertyColumnOptionsModal = true;
  }

  onPropertyColumnOptionsPanelClose() {
    this.showPropertyColumnOptionsModal = false;
    this.propertyColumnOptionsPanelClosed.emit();
  }

  onPropertyColumnOptionsApplyChanges(changes: { activeList: string[] }) {
    this.showPropertyColumnOptionsModal = false;
    this.propertyColumnOptionsApplyChanges.emit(changes);
  }
}
