import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { ContactStatus } from '../../../../../src/app/models/contact-status';
import { ContactViewModel } from '../../../../../src/app/models/contact-view-model';
import { ContactService } from '../../../../../src/app/services/contact.service';
import { StateService } from '../../../../../src/app/services/state.service';

@Component({
  selector: 'app-contact-detail',
  templateUrl: './contact-detail.component.html',
  styleUrls: ['./contact-detail.component.scss']
})
export class ContactDetailComponent implements OnInit, OnChanges, OnDestroy{
  @Input() viewModel: ContactViewModel;
  @Output() statusChangeEvent = new EventEmitter<boolean>();
  public dateString: Date;
  public showAcceptButton = false;
  public showConnectedSince = false;
  public showConnectionRequestSent = false;
  public showContactInfoTable = false;
  public showDeclineButton = false;
  public showDisconnectButton = false;
  public showBlockButton = false;
  public showInvitationMessage = false;
  public showRevokeButton = false;
  public subscriptions = [];
  public error = false;

  constructor(
    public contactService: ContactService,
    public stateService: StateService) { }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!changes.viewModel) {
      return;
    }

    this.dateString = new Date(this.viewModel.inviteStatusTimestamp);

    this.showConnectedSince = this.viewModel.contactStatus === ContactStatus.accepted;
    this.showDisconnectButton = this.viewModel.contactStatus === ContactStatus.accepted;
    this.showBlockButton = this.viewModel.contactStatus === ContactStatus.accepted;
    this.showDeclineButton = this.viewModel.contactStatus === ContactStatus.incoming;
    this.showAcceptButton = this.viewModel.contactStatus === ContactStatus.incoming;

    this.showRevokeButton = this.viewModel.contactStatus === ContactStatus.outgoing;
    this.showConnectionRequestSent = (this.viewModel.contactStatus === ContactStatus.incoming) ||
      (this.viewModel.contactStatus === ContactStatus.outgoing);

    this.showInvitationMessage =
      (this.viewModel.contactStatus === ContactStatus.incoming ||
        this.viewModel.contactStatus === ContactStatus.outgoing) &&
      (this.viewModel.message?.length > 0);

    this.showContactInfoTable = (this.viewModel.contactStatus === ContactStatus.accepted) ||
      (this.viewModel.contactStatus === ContactStatus.outgoing);
  }

  emailLink() {
    window.open('mailto:' + this.viewModel?.email, '_blank');
  }

  statusAccepted(contactStatus: string) {
    if (contactStatus === ContactStatus.accepted) {
      return true;
    }
    return false;
  }

  updateStatus(status, updatedBy) {
    this.stateService.showModalProgress('Updating Status...');
    this.error = false;
    const subscription = this.contactService.updateInvitation(this.viewModel.invitationId, status, updatedBy)
      .subscribe(
        (res) => {
          this.statusChangeEvent.emit(true);
        },
        (err) => {
          this.statusChangeEvent.emit(false);
        }
      );
    this.subscriptions.push(subscription);
    return subscription;
  }

  acceptInvite() {
    this.updateStatus(ContactStatus.accepted.toUpperCase(), this.viewModel.receiverContactId);
  }

  declineInvite() {
    this.updateStatus(ContactStatus.denied.toUpperCase(), this.stateService.currentUser.userId);
  }

  revokeInvite() {
    this.updateStatus(ContactStatus.revoked.toUpperCase(), this.stateService.currentUser.userId);
  }

  removeInvite() {
    this.updateStatus(ContactStatus.removed.toUpperCase(), this.stateService.currentUser.userId);
  }

  blockInvite() {
    this.updateStatus(ContactStatus.blocked.toUpperCase(), this.stateService.currentUser.userId);
  }

}
