/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import { ModalService, ModalSize } from './modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { DataSharingComponent } from '../components/data-sharing/data-sharing.component';

@Injectable({
  providedIn: 'root',
})
export class DataSharingService {
  public modalRef: BsModalRef = new BsModalRef();
  public consent: Subject<boolean> = new Subject<boolean>();

  constructor(public modalService: ModalService) {}

  public showModal() {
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
    this.modalRef.content.consent.subscribe((userConsent: any) => {
      this.modalService.hide(this.modalRef);
      this.consent.next(userConsent);
    });
  }
}
