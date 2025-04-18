import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-manage-property-button',
  templateUrl: './manage-property-button.component.html',
  styleUrls: ['./manage-property-button.component.scss'],
  standalone: false
})
export class ManagePropertyButtonComponent {
  @Input() activeColumnsList: string[];
  @Input() inactiveColumnsList: string[];

  @Output() managePropertyApplyChanges = new EventEmitter<{ activeList: string[] }>();
  @Output() managePropertyPanelClosed = new EventEmitter<void>();

  showManagePropertyModal = false;

  constructor() {}

  showManagePropertyPopup() {
    this.showManagePropertyModal = true;
  }

  onManagePropertyPanelClose() {
    this.showManagePropertyModal = false;
    this.managePropertyPanelClosed.emit();
  }

  onManagePropertyApplyChanges(changes: { activeList: string[] }) {
    this.showManagePropertyModal = false;
    this.managePropertyApplyChanges.emit(changes);
  }
}
