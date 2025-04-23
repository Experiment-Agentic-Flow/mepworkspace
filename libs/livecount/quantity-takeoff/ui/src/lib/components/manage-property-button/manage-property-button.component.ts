import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-manage-property-button',
  templateUrl: './manage-property-button.component.html',
  styleUrls: ['./manage-property-button.component.scss'],
  standalone: false
})
export class ManagePropertyButtonComponent {
  @Input() activeColumnsList: PropertyInfo[];
  @Input() inactiveColumnsList: PropertyInfo[];

  @Output() managePropertyApplyChanges = new EventEmitter<{ activeList: PropertyInfo[] }>();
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

  onManagePropertyApplyChanges(changes: { activeList: PropertyInfo[] }) {
    this.showManagePropertyModal = false;
    this.managePropertyApplyChanges.emit(changes);
  }
}
