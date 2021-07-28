import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { ConfirmationDialog, CustomDialogOptions } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, Observable, of } from 'rxjs';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  private currentSelectedContact: Contact;
  @Input() isSpinnerVisible: boolean;
  @Input() isPanelOpen: boolean;
  @Input() width: number;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();
  @Output() public deleteContact = new EventEmitter<string>();
  @Output() public contactChanged = new EventEmitter<any>();

  selectedCountry: { code: string; name: any };
  isNewApplicationNavigationEnabled$: Observable<boolean>;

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
  dialogOptions: CustomDialogOptions;

  constructor(
    private formBuilder: FormBuilder,
    private confirmationDialog: ConfirmationDialog,
    private transloco: TranslocoService,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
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
    this.dialogOptions = {
      title: "Permanently Delete Item?",
      message: "Changes you made will not be saved",
      primaryButtonText: "Yes, Delete",
      secondaryButtonText: "cancel"
    };
    // const deleteDialog = this.confirmationDialog.deleteConfirmation();
    // deleteDialog.then((dialogResult: any) => {
    //   if (dialogResult) {
    //     this.deleteContact.emit(this.currentSelectedContact.id);
    //   }
    // });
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
