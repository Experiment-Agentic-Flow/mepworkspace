/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable, OnDestroy } from '@angular/core';
import { ModalService, ModalSize } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Observable, Subscription } from 'rxjs';
import { DataSharingComponent } from '../components/data-sharing/data-sharing.component';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DataSharingService {
  public modalRef: BsModalRef = new BsModalRef();

  constructor(public modalService: ModalService) {}

  public getConsent() {
    return this.modalRef.content.consent;
  }

  public setUpDataSharingModal(): Observable<boolean> {
    this.modalService.hideAll();
    this.modalRef = this.modalService.show(DataSharingComponent, ModalSize.medium, true, {
      imagePath: './assets/Trimble_Globe_Earth.png',
      logoPath: '../../../../assets/images/LOGO.png',
      title: 'Help us improve!',
      // eslint-disable-next-line max-len
      text: "We are always looking to improve Tekla MEP's functionality and optimize your experience. By accepting to the sharing program, together we can make a MEP solution that meets your needs! In order to achieve this we will track how you interact with the software.\n\n This data will only be used for development and strategy purposes.",
      buttonText: 'Get started',
      accepted: true,
      userUuid: '',
    });
    return this.getConsent().pipe(
      map((userConsent) => {
        this.modalService.hide(this.modalRef);
        return userConsent;
      })
    );
  }
}
