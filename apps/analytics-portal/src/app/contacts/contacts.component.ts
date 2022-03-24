import { Component, HostBinding, OnDestroy, OnInit } from '@angular/core';
import { ContactViewModel } from '../models/contact-view-model';
import { ContactService } from '../services/contact.service';
import { StateService } from '../services/state.service';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { ContactStatus } from '../models/contact-status';
import * as moment from 'moment';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit, OnDestroy {
  @HostBinding('class') class = 'modus-content-rows';

  public contacts: ContactViewModel[] = [];
  public existingInvitations: ContactViewModel[] = [];
  public suggestedInvitations: ContactViewModel[] = [];
  public incomingInvitations: ContactViewModel[] = [];
  public selectedExistingInvitation: ContactViewModel = null;
  public selectedSuggestedInvitation: ContactViewModel = null;
  public selectedIncomingInvitation: ContactViewModel = null;
  public showIncomingTab = false;
  public showSuggestedTab = false;
  public incomingInvitationCount = 0;
  public userRole: string = null;
  public activeTab = 'existing';
  public subscriptions = [];
  public error;
  public success;
  public contactName = '';
  public isManufacturer;

  constructor(
    public contactService: ContactService,
    public customerService: CustomerService,
    public stateService: StateService,
    public toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.userRole = this.customerService.getCustomerRoleFromString(this.stateService.currentUser.customerRole);
    this.isManufacturer = this.userRole === CustomerRole.manufacturer;
    this.initialize();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  public initialize() {
    this.showIncomingTab = this.userRole === CustomerRole.contractor;
    this.showSuggestedTab = this.userRole === CustomerRole.manufacturer;

    this.stateService.showModalProgress('Getting contact information...');
    this.subscriptions.push(
      this.contactService.getContacts().subscribe((list: ContactViewModel[]) => {
        this.contacts = list || [];
        this.contacts.forEach(
          (c) => (c.contactStatus = this.contactService.getContactStatusFromString(c.inviteStatus))
        );
        this.incomingInvitations = this.getIncomingInvitations(this.contacts);
        this.suggestedInvitations = this.getSuggestedInvitations(this.contacts);
        this.existingInvitations = this.getExistingInvitations(this.contacts);
        this.incomingInvitationCount = this.incomingInvitations.length;
        this.stateService.hideModalProgress();
      })
    );
  }

  public hideSelected(): void {
    this.selectedExistingInvitation = null;
    this.selectedSuggestedInvitation = null;
    this.selectedIncomingInvitation = null;
  }

  public get showExistingInvitation(): boolean {
    return this.selectedExistingInvitation !== null;
  }

  public get showSuggestedInvitation(): boolean {
    return this.selectedSuggestedInvitation !== null;
  }

  public get showIncomingInvitation(): boolean {
    return this.selectedIncomingInvitation !== null;
  }

  public get showSelectedItem(): boolean {
    return this.showExistingInvitation || this.showIncomingInvitation || this.showSuggestedInvitation;
  }

  public setActiveTab(tab: string) {
    this.activeTab = tab;
    this.hideSelected();
  }

  public getExistingInvitations(contacts: ContactViewModel[]) {
    const existingInvitations: ContactViewModel[] = [];

    for (const item of contacts) {
      if (item.contactStatus === ContactStatus.accepted) {
        item.displayName = `${item.firstName} ${item.lastName}`;
        item.displayCaption = `${item.companyName} User`;
        item.detailDisplayCaption = item.companyName;
        existingInvitations.push(item);
      }
    }

    // this if case is currently here b/c of MVP restriction that only manufactureres get to send invitations
    if (this.userRole === CustomerRole.manufacturer) {
      for (const item of contacts) {
        if (
          item.contactStatus === ContactStatus.pending &&
          item.senderContactId === this.stateService.currentUser.userId
        ) {
          item.contactStatus = ContactStatus.outgoing;
          const date = moment(item.inviteStatusTimestamp);
          item.dateRequested = date.format('MM/DD/YYYY');
          item.firstName = 'Pending Acceptance';
          item.lastName = 'Pending Acceptance';
          item.address1 = 'Pending Acceptance';
          item.address2 = 'Pending Acceptance';
          item.city = 'Pending Acceptance';
          item.state = 'Pending Acceptance';
          item.zip = 'Pending Acceptance';
          item.email = 'Pending Acceptance';
          item.phone = 'Pending Acceptance';
          item.displayName = item.companyName + ' User';
          item.displayCaption = `invited on ${item.dateRequested}`;
          item.detailDisplayCaption = '';
          existingInvitations.push(item);
        }
      }
    }
    existingInvitations.sort((a, b) => new Date(a.dateRequested).getTime() - new Date(b.dateRequested).getTime());

    return existingInvitations;
  }

  public getSuggestedInvitations(contacts: ContactViewModel[]) {
    const suggestedInvitations: ContactViewModel[] = [];

    for (const item of contacts) {
      if (item.contactStatus === ContactStatus.suggested && this.userRole === CustomerRole.manufacturer) {
        if (item.mostRecentAdClickDate) {
          item.mostRecentAdClickDate = moment(item.mostRecentAdClickDate).format('MM/DD/YYYY');
        } else {
          item.mostRecentAdClickDate = 'N/A';
        }
        if (item.mostRecentSearchDate) {
          item.mostRecentSearchDate = moment(item.mostRecentSearchDate).format('MM/DD/YYYY');
        } else {
          item.mostRecentSearchDate = 'N/A';
        }
        suggestedInvitations.push(item);
      }
    }

    suggestedInvitations.sort((a, b) => new Date(a.dateRequested).getTime() - new Date(b.dateRequested).getTime());

    return suggestedInvitations;
  }

  public getIncomingInvitations(contacts: ContactViewModel[]): ContactViewModel[] {
    const incomingInvitations: ContactViewModel[] = [];
    // this if case is currently here b/c of MVP restriction that only contractors get to receive invitations
    if (this.userRole === CustomerRole.contractor) {
      for (const item of contacts) {
        if (
          item.contactStatus === ContactStatus.pending &&
          item.receiverContactId === this.stateService.currentUser.userId
        ) {
          item.contactStatus = ContactStatus.incoming;
          incomingInvitations.push(item);
        }
      }
    }

    incomingInvitations.sort((a, b) => new Date(a.dateRequested).getTime() - new Date(b.dateRequested).getTime());

    return incomingInvitations;
  }

  public revealExistingInvitation(item: ContactViewModel): void {
    this.hideSelected();
    this.selectedExistingInvitation = item;
  }

  public revealSuggestedInvitation(item: ContactViewModel): void {
    this.hideSelected();
    this.selectedSuggestedInvitation = item;
  }

  public revealIncomingInvitation(item: ContactViewModel): void {
    this.hideSelected();
    this.selectedIncomingInvitation = item;
  }

  handleStatusChangeEvent(statusChangeSuccess: boolean) {
    this.stateService.hideModalProgress();
    if (statusChangeSuccess) {
      this.initialize();
      this.selectedExistingInvitation = null;
      this.selectedSuggestedInvitation = null;
      this.selectedIncomingInvitation = null;
      this.toastService.success('Your action was successful!');
    } else {
      this.toastService.error('Sorry, that action failed. Please try again.');
    }
  }

  closeError() {
    this.error = false;
  }

  closeSuccess() {
    this.success = false;
  }

  clearContact() {
    this.contactName = '';
  }
}
