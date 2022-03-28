/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { UserViewModel } from '../../../../../src/app/models/user-view-model';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { UserInformationWrapper } from '../../../../../src/app/models/user-information-wrapper';
import { UserInformationModel } from '../../../../../src/app/models/user-information-model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})

export class ProfileComponent implements OnInit {
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();

  public user = new UserViewModel();
  public busyMessage = null;
  public form: FormGroup;

  constructor(
    public userService: UserService,
    public stateService: StateService) {
    this.initForm(new UserViewModel());
  }
  async ngOnInit() {
    this.user = this.stateService.currentUser;
    this.initForm(this.user);
  }

  public initForm(user: UserViewModel) {
    this.form = new FormGroup({
      jobTitle: new FormControl(user.jobTitle),
      phoneNumber: new FormControl(user.phoneNumber),
      userTimezoneId: new FormControl(user.userTimezoneId)
    });
  }

  public close(): void {
    this.closeEvent.emit();
  }

  public async save() {
    const userObj = new UserInformationWrapper();
    userObj.data = [];
    userObj.data.push(new UserInformationModel(this.form.value.jobTitle, this.form.value.phoneNumber));
    this.user.jobTitle = this.form.value.jobTitle;
    this.user.phoneNumber = this.form.value.phoneNumber;
    this.busyMessage = 'Updating Profile';
    this.userService.updateUserInformation(userObj).subscribe(
      () => {
        this.user.jobTitle = this.form.value.jobTitle;
        this.user.phoneNumber = this.form.value.phoneNumber;
        this.closeEvent.emit();
      }
    );
  }

  public isDirty(): boolean {
    return this.stateService.isDirty(this.user, this.form.value);
  }
}
