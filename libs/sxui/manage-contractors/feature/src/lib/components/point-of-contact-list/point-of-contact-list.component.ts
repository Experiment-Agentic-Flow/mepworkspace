import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { UserName } from '@hcworkspace/sxui/manage-contractors/model';
import isEqual from 'lodash/isEqual';

@Component({
  selector: 'mep-sxui-point-of-contact-list',
  templateUrl: './point-of-contact-list.component.html',
  styleUrls: ['./point-of-contact-list.component.scss']
})
export class PointOfContactListComponent implements OnChanges {
  basePath: string = '/assets/images/';
  @Input() userList: UserName[] = [];
  @Input() showDeleteIcon: boolean = false;
  @Output() updatedUserList = new EventEmitter();

  constructor() {
  };

  ngOnChanges(changes: SimpleChanges) {
    const { userList } = changes;

    if (!isEqual(userList.previousValue, userList.currentValue)) {
      this.updatedUserList.emit(this.userList);
    }
  }

  deleteUser(id: number) {
    this.userList = this.userList.filter(data => data.id != id);
    this.updatedUserList.emit(this.userList);
  }

  onClickNotification(selectedUser: UserName) {
    selectedUser.notificationFlag = !selectedUser.notificationFlag;

    if (!selectedUser.notificationFlag) {
      selectedUser.attachmentFlag = false;
    }
  }

  onClickAttachment(selectedUser: UserName) {
    selectedUser.attachmentFlag = !selectedUser.attachmentFlag;
  }

  getNotificationImageUrl(selectedUser: UserName) {
    if (selectedUser?.notificationFlag) {
      return this.basePath + 'active-notification.svg';
    } else {
      return this.basePath + 'notification.svg';
    }
  }

  getAttachmentImageUrl(selectedUser: UserName) {
    if (selectedUser?.attachmentFlag) {
      return this.basePath + 'active-attachment.svg';
    } else {
      return this.basePath + 'attachment.svg';
    }
  }
}
