/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable, OnDestroy } from '@angular/core';
import { ModalService, ModalSize } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { DataSharingComponent } from '../components/data-sharing/data-sharing.component';

@Injectable({
  providedIn: 'root'
})
export class DataSharingService implements OnDestroy{
    public modalRef: BsModalRef = new BsModalRef;
    public subscriptions: Subscription[] =[];

    constructor(public modalService: ModalService) { }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    public setUpDataSharingModal() {
        this.modalService.hideAll();
          this.modalRef = this.modalService.show(DataSharingComponent, ModalSize.medium, true, {
            imagePath: '../../../../assets/images/backgrounds/data-sharing-background.png',
            logoPath: '../../../../assets/images/LOGO.png',
            title: 'Welcome to Tekla MEP',
            // eslint-disable-next-line max-len
            text: 'Do you consent to have your data collected?',
            buttonText: 'Continue',
            accepted: true,
            userUuid: "",
          });
          this.subscriptions.push(this.modalRef.content.consent.subscribe((userConsent: boolean) => {
            sessionStorage.setItem("consent", userConsent ? 'true' : 'false');
            this.modalService.hide(this.modalRef);
          }));
      }
}
