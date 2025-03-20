import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DistributorUserModel } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-sxui-point-of-contact-list',
  templateUrl: './point-of-contact-list.component.html',
  styleUrls: ['./point-of-contact-list.component.scss'],
  standalone: false
})
export class PointOfContactListComponent {
  basePath: string = '/assets/images/';
  @Input() userList: DistributorUserModel[];
  @Input() showDeleteIcon: boolean = false;
  @Output() onUserDelete: EventEmitter<number> = new EventEmitter();
  @Output() onUserSettingsChange: EventEmitter<DistributorUserModel> = new EventEmitter();

  constructor() {
  };

  deleteUser(id: number) {
    this.onUserDelete.emit(id);
  }

  onClickNotification(selectedUser: DistributorUserModel) {
    const modifiedUser = { ...selectedUser };

    modifiedUser.notificationFlag = !modifiedUser.notificationFlag;

    if (!modifiedUser.notificationFlag) {
      modifiedUser.attachmentFlag = false;
    }

    this.onUserSettingsChange.emit(modifiedUser);
  }

  onClickAttachment(selectedUser: DistributorUserModel) {
    selectedUser.attachmentFlag = !selectedUser.attachmentFlag;
  }

  getNotificationImageUrl(selectedUser: DistributorUserModel) {
    if (selectedUser?.notificationFlag) {
      return this.basePath + 'active-notification.svg';
    } else {
      return this.basePath + 'notification.svg';
    }
  }

  getAttachmentImageUrl(selectedUser: DistributorUserModel) {
    if (selectedUser?.attachmentFlag) {
      return this.basePath + 'active-attachment.svg';
    } else {
      return this.basePath + 'attachment.svg';
    }
  }
}
