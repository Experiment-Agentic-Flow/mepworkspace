import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DistributorContactModel } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-sxui-point-of-contact-list',
  templateUrl: './point-of-contact-list.component.html',
  styleUrls: ['./point-of-contact-list.component.scss']
})
export class PointOfContactListComponent {
  basePath: string = '/assets/images/';
  @Input() userList: DistributorContactModel[];
  @Input() showDeleteIcon: boolean = false;
  @Output() onUserDelete: EventEmitter<number> = new EventEmitter();
  @Output() onUserSettingsChange: EventEmitter<DistributorContactModel> = new EventEmitter();

  constructor() {
  };

  deleteUser(id: number) {
    this.onUserDelete.emit(id);
  }

  onClickNotification(selectedUser: DistributorContactModel) {
    const modifiedUser = { ...selectedUser };

    modifiedUser.notificationFlag = !modifiedUser.notificationFlag;

    if (!modifiedUser.notificationFlag) {
      modifiedUser.attachmentFlag = false;
    }

    this.onUserSettingsChange.emit(modifiedUser);
  }

  onClickAttachment(selectedUser: DistributorContactModel) {
    selectedUser.attachmentFlag = !selectedUser.attachmentFlag;
  }

  getNotificationImageUrl(selectedUser: DistributorContactModel) {
    if (selectedUser?.notificationFlag) {
      return this.basePath + 'active-notification.svg';
    } else {
      return this.basePath + 'notification.svg';
    }
  }

  getAttachmentImageUrl(selectedUser: DistributorContactModel) {
    if (selectedUser?.attachmentFlag) {
      return this.basePath + 'active-attachment.svg';
    } else {
      return this.basePath + 'attachment.svg';
    }
  }
}
