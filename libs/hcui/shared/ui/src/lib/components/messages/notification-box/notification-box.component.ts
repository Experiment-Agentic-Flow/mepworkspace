import { Component, Input, EventEmitter, Output, AfterViewInit } from '@angular/core';
import { NotificationViewMenuModel } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-notification-box',
  templateUrl: './notification-box.component.html',
  styleUrls: ['./notification-box.component.scss']
})
export class NotificationBoxComponent implements AfterViewInit {
  @Input() visible = true;
  @Input() heading: string;
  @Input() message: string;
  @Input() boxType: 'info' | 'warning' | 'error' = 'info';
  @Input() height = '100px';
  @Input() width = '280px';
  @Input() controlName = 'notificationBox';
  @Input() showViewButton = false;
  @Input() viewButtonText = 'View';
  @Input() viewMenuItems: NotificationViewMenuModel[] = [];

  @Input() showUpdateAllButton = false;
  @Input() updateAllButtonText = 'Update All';

  @Output() viewOptionClicked: EventEmitter<number> = new EventEmitter();
  @Output() updateAllClicked: EventEmitter<void> = new EventEmitter();

  showViewMenu = false;

  constructor() { }

  ngAfterViewInit() {
    const findViewButton = document.getElementById('notificationBox_viewButton');
    if (findViewButton) {
      findViewButton.setAttribute('id', this.controlName + '_viewButton');
    }
  }

  onViewMenuItemClick(viewMenuItemIndex: number) {
    this.showViewMenu = false;
    this.viewOptionClicked.emit(viewMenuItemIndex);
  }

  onUpdateAllClick() {
    this.updateAllClicked.emit();
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
    contentElement.style.margin = '-12px';
  }

  onDialogHidden(e) {
    this.showViewMenu = false;
  }
}
