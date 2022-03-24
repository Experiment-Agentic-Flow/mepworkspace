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

import { Component, HostBinding, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { AboutComponent } from '../home/components/about/about.component';
import { ProfileComponent } from '../home/components/profile/profile.component';
import { SubscriptionsComponent } from '../home/components/subscriptions/subscriptions.component';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { ModalService, ModalSize } from '../services/modal.service';
import { ReleaseNotesService } from '../services/release-notes.service';
import { StateService } from '../services/state.service';
import { TermsOfServiceComponent } from '../shared/terms-of-service/terms-of-service.component';
import { ContactInformationComponent } from './components/contact-information/contact-information.component';
import { ReleaseNotesComponent } from './components/release-notes/release-notes.component';

@Component({
  selector: 'app-help',
  templateUrl: './help.component.html',
  styleUrls: ['./help.component.scss'],
})
export class HelpComponent implements OnInit {
  @HostBinding('class') class = 'modus-content-rows';
  public bsModalRef: BsModalRef;
  public userGuideLabel: string;

  public isInternal = false;
  public showAbout = false;
  public showContentPlacementVid = false;
  public showContReleaseNotes = false;
  public showContUserGuide = false;
  public showDistReleaseNotes = false;
  public showDistUserGuide = false;
  public showIntroVid = false;
  public showManfReleaseNotes = false;
  public showManfUserGuide = false;
  public showProfile = false;
  public showScoreOverview = false;
  public showSubscriptions = false;
  public showTerms = false;

  constructor(
    public stateService: StateService,
    public modalService: ModalService,
    public customerService: CustomerService,
    public releaseNotesService: ReleaseNotesService
  ) {}

  ngOnInit(): void {
    const role = this.customerService.getCustomerRoleFromString(this.stateService.currentUser.customerRole);
    this.calculateCardVisibility(role);
  }

  calculateCardVisibility(role: string): void {
    switch (role) {
      case CustomerRole.manufacturer:
        this.isInternal = false;
        this.showAbout = true;
        this.showContentPlacementVid = true;
        this.showContReleaseNotes = false;
        this.showContUserGuide = false;
        this.showDistReleaseNotes = false;
        this.showDistUserGuide = false;
        this.showIntroVid = true;
        this.showManfReleaseNotes = true;
        this.showManfUserGuide = true;
        this.showProfile = true;
        this.showScoreOverview = true;
        this.showSubscriptions = true;
        this.showTerms = true;
        break;

      case CustomerRole.distributor:
        this.isInternal = false;
        this.showAbout = false;
        this.showContentPlacementVid = false;
        this.showContReleaseNotes = false;
        this.showContUserGuide = false;
        this.showDistReleaseNotes = false;
        this.showDistUserGuide = true;
        this.showIntroVid = false;
        this.showManfReleaseNotes = false;
        this.showManfUserGuide = false;
        this.showProfile = false;
        this.showScoreOverview = false;
        this.showSubscriptions = false;
        this.showTerms = false;
        break;

      case CustomerRole.contractor:
        this.isInternal = false;
        this.showAbout = false;
        this.showContentPlacementVid = false;
        this.showContReleaseNotes = false;
        this.showContUserGuide = true;
        this.showDistReleaseNotes = false;
        this.showDistUserGuide = false;
        this.showIntroVid = false;
        this.showManfReleaseNotes = false;
        this.showManfUserGuide = false;
        this.showProfile = false;
        this.showScoreOverview = false;
        this.showSubscriptions = false;
        this.showTerms = false;
        break;

      case CustomerRole.internal:
        this.isInternal = true;
        this.showAbout = false;
        this.showContentPlacementVid = true;
        this.showContReleaseNotes = true;
        this.showContUserGuide = true;
        this.showDistReleaseNotes = true;
        this.showDistUserGuide = true;
        this.showIntroVid = true;
        this.showManfReleaseNotes = true;
        this.showManfUserGuide = true;
        this.showProfile = false;
        this.showScoreOverview = true;
        this.showSubscriptions = false;
        this.showTerms = false;
        break;

      default:
        break;
    }
  }

  public openModalReleaseNotes(releaseRole: string): void {
    this.releaseNotesService.releaseRole = releaseRole;
    this.bsModalRef = this.modalService.show(ReleaseNotesComponent, ModalSize.medium);
    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public openModalContactInfo(): void {
    this.bsModalRef = this.modalService.show(ContactInformationComponent, ModalSize.medium);
    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public openModalProfile(): void {
    this.bsModalRef = this.modalService.show(ProfileComponent, ModalSize.small);

    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public openModalAbout(): void {
    this.bsModalRef = this.modalService.show(AboutComponent, ModalSize.small);

    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public openModalTerms(): void {
    this.bsModalRef = this.modalService.show(TermsOfServiceComponent, ModalSize.large);

    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });

    this.bsModalRef.content.agreeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public openModalSubscriptions(): void {
    this.bsModalRef = this.modalService.show(SubscriptionsComponent, ModalSize.medium);

    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public closeModal(): void {
    this.modalService.hide(this.bsModalRef);
  }
}
