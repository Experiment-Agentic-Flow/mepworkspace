import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit, CanComponentDeactivate {
  @ViewChild('contactsPanel') contactsPanel;
  alive = true;
  contacts$: Observable<Contact[]>;
  isEdit = false;
  isFormChanged = false;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  selectedContact: Contact;

  constructor(
    private contactsFacade: ContactsFacade,
    private router: Router,
    private confirmationDialog: ConfirmationDialog,
    private contactsStateService: StateService
  ) {
    this.isNewApplicationNavigationEnabled$ = this.contactsStateService.featureNewApplicationNavigation$;
  }

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
    this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
    this.contactsFacade.alterActionContactStatus$.pipe(takeWhile(() => this.alive)).subscribe((submitContactStatus) => {
      if (submitContactStatus) {
        this.contactsPanel.reset();
      }
    });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  calculateName(contact: Contact) {
    return [contact.firstName, contact.lastName].join(' ').trim();
  }

  createNew() {
    this.router.navigate(['contacts/details']);
  }

  editSelectedContact(event) {
    this.router.navigate(['contacts/details'], { queryParams: { id: event.data.id } });
  }

  openContactPanelForEdit(event) {
    this.selectedContact = { ...event.data }; //need for detect changes when select again same row
    this.contactsFacade.openPanel();
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.isFormChanged) {
      this.contactsFacade.closePanel();
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.quitDialog().afterClosed$.subscribe((dialogResult: any) => {
      if (dialogResult) {
        this.contactsFacade.closePanel();
      }
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  private quitDialog() {
    return this.isEdit
      ? this.confirmationDialog.quitEditConfirmation()
      : this.confirmationDialog.quitCreateConfirmation();
  }

  onOpenContactsPanel() {
    this.selectedContact = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    this.contactsFacade.openPanel();
  }

  onCloseContactsPanel() {
    this.contactsFacade.closePanel();
  }

  onSaveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
  }

  onDeleteContact(contactId: string) {
    this.contactsFacade.deleteContact(contactId);
  }

  onFormContactChanged(formChanged: any) {
    this.isFormChanged = formChanged.isChangedForm;
    this.isEdit = formChanged.isEdit;
  }
}
