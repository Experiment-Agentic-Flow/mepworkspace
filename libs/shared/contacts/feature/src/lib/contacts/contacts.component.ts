import { Component, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit, CanComponentDeactivate {
  contacts$: Observable<Contact[]>;
  isSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  selectedContact: Contact;

  isFormChanged = false;
  isEdit = false;

  constructor(
    private contactsFacade: ContactsFacade,
    private router: Router,
    private confirmationDialog: ConfirmationDialog
  ) {}

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
    this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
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
    this.selectedContact = {...event.data}; //need for detect changes when select again same row 
    this.contactsFacade.openPanel();
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.isFormChanged) {
      this.contactsFacade.closePanel();
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.quitDialog().then((dialogResult: any) => {      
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
    const deleteDialog = this.confirmationDialog.deleteConfirmation();

    deleteDialog.then((dialogResult: any) => {
      if (dialogResult) {
        this.contactsFacade.deleteContact(contactId);
      }
    });
  }

  onFormContactChanged(formChanged: any) {
    this.isFormChanged = formChanged.isChangedForm;
    this.isEdit = formChanged.isEdit;
  }
}
