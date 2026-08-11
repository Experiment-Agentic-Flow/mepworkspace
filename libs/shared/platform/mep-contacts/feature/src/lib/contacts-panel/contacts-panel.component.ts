import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContactsPanelComponent {
  private currentSelectedContact: Contact;
  @ViewChild('companyInput') companyInput: ElementRef<HTMLInputElement>;

  @Input() isSpinnerVisible: boolean;
  @Input() isPanelOpen: boolean;
  @Input() width: string;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();
  @Output() public deleteContact = new EventEmitter<string>();
  @Output() public contactChanged = new EventEmitter<any>();
  @Output() public keepEditing = new EventEmitter<boolean>();

  selectedCountry: { code: string; name: any } = null;
  awaitingDeleteResult = false;
  awaitingEditing = false;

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

  constructor(
    private formBuilder: FormBuilder,
    private dialogService: MepDialogService,
    private transloco: TranslocoService
  ) {
    this.initForm();
  }

  //Happens when you change any field on the form, except the country select.
  public onChange($event) {
    this.updateChangedObject(true);
  }

  //Happens when a change is made in the country select.
  public onCountryChange(countryCode: string) {
    this.updateChangedObject(true);
    if (Object.keys(this.transloco.translateObject('countries')).includes(countryCode)) {
      this.selectedCountry = {
        code: countryCode,
        name: this.transloco.translate('countries.' + countryCode),
      };
    } else {
      this.selectedCountry = null;
    }
  }

  closePanel() {
    this.reset();
    this.closeContactsPanel.emit('close');
  }

  private quitDialog() {
    return this.isEdit ? this.dialogService.quitEditingConfirmation() : this.dialogService.quitCreatingConfirmation();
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
      this.quitDialog().afterClosed$.subscribe((dialogResult: any) => {
        if (dialogResult) {
          this.isEdit = isEdit;
          this.updateChangedObject(false);
          callback();
        } else {
          this.currentSelectedContact = this.getContactFromForm();
          this.keepEditing.emit(true);
          this.awaitingEditing = true;
        }
      });
    } else {
      callback();
      this.isEdit = isEdit;
      this.awaitingEditing = false;
    }
  }

  onOpenPanel() {
    if (this.awaitingEditing) {
      this.awaitingEditing = false;
      return;
    }
    if (this.currentSelectedContact && this.currentSelectedContact.id) {
      this.dialogResult(this.resetAndPatch.bind(this), true);
    } else {
      this.dialogResult(this.reset.bind(this), false);
    }
    this.focusCompanyInput();
  }

  private resetAndPatch() {
    this.reset();
    this.contactForm.patchValue(this.currentSelectedContact);
    if (Object.keys(this.transloco.translateObject('countries')).includes(this.currentSelectedContact.country)) {
      this.selectedCountry = {
        code: this.selectedContact.country,
        name: this.transloco.translate('countries.' + this.selectedContact.country),
      };
    } else {
      this.selectedCountry = null;
    }
  }

  reset() {
    this.isOnSubmit = false;
    this.selectedCountry = null;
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
  }

  private focusCompanyInput(): void {
    if (this.companyInput?.nativeElement) {
      this.companyInput.nativeElement.focus();
    }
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
      lastName: [],
      email: ['', [Validators.email]],
      phoneNumber: [],
      company: ['', [this.whitespaceValidator]],
      addressLine1: [],
      addressLine2: [],
      city: [],
      stateProvince: [],
      postalCode: [],
      country: [],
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

  public get company() {
    return this.contactForm.get('company');
  }

  public get showWarningForInvalidEmail() {
    return this.email.invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidCompany() {
    return this.company.invalid && this.isOnSubmit;
  }
}
