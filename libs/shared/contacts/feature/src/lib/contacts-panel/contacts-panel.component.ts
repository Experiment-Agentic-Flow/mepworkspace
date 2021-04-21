import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  private currentSelectedContact: Contact;
  @Input() isSpinnerVisible: boolean;
  @Input() isPanelOpen: boolean;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();
  @Output() public deleteContact = new EventEmitter<string>();
  @Output() public contactChanged = new EventEmitter<any>();

  @Input('selectedContact') set selectedContact(value: Contact) {
    this.currentSelectedContact = value;

    if (this.isPanelOpen) {
      this.onOpenPanel();
    }
  }
  get selectedContact(): Contact {
    return this.currentSelectedContact;
  }

  contactForm: FormGroup;
  isOnSubmit: boolean;
  isEdit = false;

  constructor(private formBuilder: FormBuilder, private confirmationDialog: ConfirmationDialog) {}

  ngOnInit(): void {
    this.initForm();
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    this.updateChangedObject(true);
  }

  onClosePanel() {
    this.dialogResult(this.closePanel.bind(this), this.isEdit);
  }

  private closePanel() {
    this.reset();
    this.closeContactsPanel.emit('close');
  }

  private quitDialog() {
    return this.isEdit
      ? this.confirmationDialog.quitEditConfirmation()
      : this.confirmationDialog.quitCreateConfirmation();
  }

  private get isContactFormChanged() {
    const { dirty, touched } = this.contactForm;
    return dirty && touched;
  }

  private updateChangedObject(isChangedForm: boolean) {
    const changedObject = { isChangedForm: isChangedForm, isEdit: this.isEdit };
    this.contactChanged.emit(changedObject);
  }

  private dialogResult(callback: () => any, isEdit: boolean): void {
    if (this.isContactFormChanged) {
      this.quitDialog().then((dialogResult: any) => {
        if (dialogResult) {
          this.isEdit = isEdit;
          this.updateChangedObject(false);
          callback();
        } else {
          this.currentSelectedContact = this.getContactFromForm();
        }
      });
    } else {
      callback();
      this.isEdit = isEdit;
    }
  }

  onOpenPanel() {
    if (this.currentSelectedContact && this.currentSelectedContact.id) {
      this.dialogResult(this.resetAndPatch.bind(this), true);
    } else {
      this.dialogResult(this.reset.bind(this), false);
    }
  }

  private resetAndPatch() {
    this.reset();
    this.contactForm.patchValue(this.currentSelectedContact);
  }

  reset() {
    this.isOnSubmit = false;
    this.contactForm.reset();
    this.updateChangedObject(false);
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.contactForm.invalid) {
      return;
    }
    const contact: Contact = this.getContactFromForm();
    this.saveContact.emit(contact);
    this.closePanel();
  }

  private getContactFromForm(): Contact {
    return {
      id: this.getFormValue('id'),
      firstName: this.getFormValue('firstName'),
      lastName: this.getFormValue('lastName'),
      email: this.getFormValue('email'),
      phoneNumber: this.getFormValue('phoneNumber'),
      company: this.getFormValue('company'),
      addressLine1: this.getFormValue('addressLine1'),
      addressLine2: this.getFormValue('addressLine2'),
      city: this.getFormValue('city'),
      stateProvince: this.getFormValue('stateProvince'),
      postalCode: this.getFormValue('postalCode'),
      country: this.getFormValue('country'),
    };
  }

  private getFormValue(formControl: string): string {
    return this.contactForm.get(formControl).value ? this.contactForm.get(formControl).value.trim() : '';
  }

  initForm() {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: ['', [this.whitespaceValidator]],
      email: ['', [Validators.email]],
      phoneNumber: [],
      company: [],
      addressLine1: [],
      addressLine2: [],
      city: [],
      stateProvince: [],
      postalCode: [],
      country: [],
    });
  }

  onDelete() {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();
    deleteDialog.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteContact.emit(this.currentSelectedContact.id);
        this.closePanel();
      }
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }

  public get lastName() {
    return this.contactForm.get('lastName');
  }

  public get email() {
    return this.contactForm.get('email');
  }

  public get showWarningForInvalidLastName() {
    return this.lastName.invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidEmail() {
    return this.email.invalid && this.isOnSubmit;
  }
}
