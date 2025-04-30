import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-manage-property-button',
  templateUrl: './manage-property-button.component.html',
  styleUrls: ['./manage-property-button.component.scss'],
  standalone: false,
})
export class ManagePropertyButtonComponent {
  @Input() activeColumnsList: PropertyInfo[];
  @Input() inactiveColumnsList: PropertyInfo[];

  @Output() columnConfigApplied = new EventEmitter<{ activeList: PropertyInfo[] }>();
  @Output() managePropertyPopupClosed = new EventEmitter<void>();
  @Output() managePropertyApplyChanges = new EventEmitter<PropertyInfo[]>();
  @Output() managePropertyPanelClosed = new EventEmitter<void>();

  showManagePropertyModal = false;

  constructor() {}

  showManagePropertyPopup() {
    this.showManagePropertyModal = true;
  }

  hideManagePropertyPopup() {
    this.showManagePropertyModal = false;
    this.managePropertyPopupClosed.emit();
  }

  onManagePropertyApplyChanges(activeList: PropertyInfo[]) {
  applyAndClosePropertyPopup(changes: { activeList: PropertyInfo[] }) {
    this.showManagePropertyModal = false;
    this.managePropertyApplyChanges.emit(activeList);
    this.columnConfigApplied.emit(changes);
  }
}
