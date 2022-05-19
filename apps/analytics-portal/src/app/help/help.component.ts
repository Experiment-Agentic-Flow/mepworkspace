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

import { Component, HostBinding, OnDestroy, OnInit } from '@angular/core';
import { ErrorService } from 'apps/analytics-portal/src/app/services/error.service';
import { DataSharingComponent } from 'libs/shared/data-sharing/util/src/lib/components/data-sharing/data-sharing.component';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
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
  styleUrls: ['./help.component.scss']
})
export class HelpComponent implements OnInit, OnDestroy{

  @HostBinding('class') class = 'modus-content-rows';
  public bsModalRef: BsModalRef;
  public userGuideLabel: string;
  public subscriptions: Subscription[] = [];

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
  public showDataSharing = true;

  constructor(public stateService: StateService, public modalService: ModalService, public customerService: CustomerService,
    public releaseNotesService: ReleaseNotesService, public errorService: ErrorService) { }

  ngOnInit(): void {
    const role = this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole);
    this.calculateCardVisibility(role);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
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

  public openModalDataSharing(): void {
    this.bsModalRef = this.modalService.show(DataSharingComponent, ModalSize.medium, false, {
      imagePath: '../../../../assets/images/backgrounds/data-sharing-background.png',
      logoPath: '../../../assets/images/Logo-Construction-Analytics-RGB-Full-Horizontal@120.png',
      title: 'Welcome to Trimble Analytics',
      // eslint-disable-next-line max-len
      text: 'Construction Analytics is your organization\'s performance engine, calibrated to your needs.\n\nBenefit from real-time insights on item use trends, track project status, and more across your organization.  For contractor users only, by using Construction Analytics, you may be sharing certain project level information including company name, project name, company state, item number and details, and quantity with other Construction Analytics users in your organization and your preferred parts manufacturers. See our FAQ for more details and manage data sharing in the Help tab',
      buttonText: 'Get Started',
      userUuid: this.stateService.currentUser.userId,
      closeButton: true,
      getUserRelations: true
    });

    this.subscriptions.push(this.bsModalRef.content.errorResponse.subscribe(
      () => this.errorService.navigateToErrorPage('The application encountered an error communicating with the Profile Service.')
    ));
    this.subscriptions.push(this.bsModalRef.content.acceptSubmitted.subscribe(() => {
      this.dataSharingSubmitted(true);
    }));
    this.subscriptions.push(this.bsModalRef.content.rejectSubmitted.subscribe(() => this.dataSharingSubmitted(false)));

    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.closeModal();
    });
  }

  public dataSharingSubmitted(preference: boolean) {
    this.stateService.setDataSharingAccepted(preference);
    this.bsModalRef.hide();
  }

  public openModalProfile(): void {
    this.bsModalRef = this.modalService.show(ProfileComponent, ModalSize.medium);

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
