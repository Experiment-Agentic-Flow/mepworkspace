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
  @Input() disabled = false;

  @Output() columnConfigApplied = new EventEmitter<PropertyInfo[]>();
  @Output() managePropertyPopupClosed = new EventEmitter<void>();

  showManagePropertyModal = false;

  constructor() {}

  showManagePropertyPopup() {
    this.showManagePropertyModal = true;
  }

  hideManagePropertyPopup() {
    this.showManagePropertyModal = false;
    this.managePropertyPopupClosed.emit();
  }
  
  applyAndClosePropertyPopup(activeList: PropertyInfo[]) {
    this.showManagePropertyModal = false;
    this.columnConfigApplied.emit(activeList);
  }
}
