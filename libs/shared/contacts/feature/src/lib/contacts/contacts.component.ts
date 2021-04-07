import { Component, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Contact, ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Router } from '@angular/router';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit, CanComponentDeactivate {
  contacts$: Observable<Contact[]>;
  isSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;
  isFormChanged$: Observable<boolean>;
  selectedContact: Contact;
  alive = true;
  isFormChanged = false;
  isEdit = false;

  private sub: Subscription;

  constructor(
    private contactsFacade: ContactsFacade,
    private router: Router,
    private confirmationDialog: ConfirmationDialog
  ) {}

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
    this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
    // this.isFormChanged$ = this.contactsFacade.isFormChanged$;

    // this.isFormChanged$.pipe(map((formState) => formState)).subscribe((state) => (this.isFormChanged = state));
  }

  // ngOnDestroy() {
  //   this.sub.unsubscribe();
  // }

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
    this.selectedContact = event.data;
    this.contactsFacade.openPanel();
  }

  canDeactivate(): Promise<boolean> | boolean {
    debugger;
    if (this.isFormChanged) {
      this.quitDialog().then((dialogResult: any) => {
        if (dialogResult) {
          this.contactsFacade.closePanel();
          // return dialogResult;
        }
        return !dialogResult;
      });
      // return false;
    } else {
      return true;
    }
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
