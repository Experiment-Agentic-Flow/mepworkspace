import {
  Component,
  computed,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { MantaEmailRequest, StateService, SummaryFacade } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { UserProfileApi, UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../summary-flags';

@Component({
  selector: 'mep-send-quote',
  templateUrl: './send-quote.component.html',
  styleUrls: ['./send-quote.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SendQuoteComponent implements OnInit, OnDestroy {
  @Output() closeSendQuotePanel = new EventEmitter<any>();
  @Output() sendQuotePanel = new EventEmitter<any>();
  @Output() contactsPanelFormChanged = new EventEmitter<any>();

  @Input() showSendQuotePanel: boolean;

  @Input() numSelected: number;

  @ViewChild('sendQuoteTitle') titleEdit: ElementRef;
  @ViewChild('additionalAttachmentUpload') additionalAttachmentUpload: ElementRef;
  @ViewChild(NgForm, { static: true }) submitQuoteForm: NgForm;
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;
  @ViewChild('contactsPanel') contactsPanel;

  sendQuoteModel: MantaEmailRequest;
  editingSubject = false;
  isTranslationNeeded = true;
  isQuoteMessageInvalid = false;
  sender: { name: string; email: string };
  attachedFiles: File[] = []; // Separate array of the raw (pre-base64 conversion) "File" types so we can keep track of their size
  totalFileSizeMB = 0;
  maxNumAttachments = 50; // Currently 50 but made this a variable so we don't have to ctrl+f 50 everywhere if we change this
  contacts$: Observable<Contact[]> = this.stateService.contacts$;
  selectedContactForPanel: Contact;
  isContactsSpinnerVisible$: Observable<boolean>;
  isContactsPanelVisible$: Observable<boolean>;
  alive = true;

  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly userProfileApi = inject(UserProfileApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly userProfileConfigService = inject(UserProfileConfigService);
  private readonly isNewUserProfileFFEnabled = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_LC_ProfilePanelUpdate
  );
  private readonly isNewUserProfileEnabled = this.userProfileConfigService.isNewUserProfileEnabled;
  private readonly useNewProfilePanel = computed(
    () => this.isNewUserProfileFFEnabled() && this.isNewUserProfileEnabled()
  );

  constructor(
    private translocoService: TranslocoService,
    private summaryFacade: SummaryFacade,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.summaryFacade.loadContacts();
    this.isContactsSpinnerVisible$ = this.stateService.isContactsSpinnerVisible$;
    this.isContactsPanelVisible$ = this.stateService.isContactsPanelVisible$;
    this.stateService.alterActionContactStatus$.pipe(takeWhile(() => this.alive)).subscribe((submitContactStatus) => {
      if (submitContactStatus) {
        this.contactsPanel.reset();
      }
    });

    this.initializeNewQuoteModel();

    if (!this.sendQuoteModel.subject) {
      this.startEditSubject();
    }

    this.translateTemplate();
  }

  ngOnDestroy() {
    this.alive = false;
    this.onCloseContactsPanel();
  }

  cancelSendQuote() {
    this.attachedFiles = []; // Clear out our copy of the attached files
    this.updateTotalFileSize(); // Update total file size (should be 0)
    this.closeSendQuotePanel.emit('close');
    this.isTranslationNeeded = true;
  }

  submitForm(form: NgForm) {
    if (this.contactSelectComponent.validateSelectedContacts()) {
      this.isQuoteMessageInvalid = this.isTextAreaEmpty();

      if (this.isQuoteMessageInvalid) {
        return false;
      }

      if (
        form.valid &&
        this.totalFileSizeMB < 25 &&
        this.allFilesUnderLimit() &&
        this.attachedFiles.length <= this.maxNumAttachments
      ) {
        this.sendQuote();
        return true;
      }
    }

    return false; // Need to return false or else it submits anyways which leads to weird behavior
  }

  sendQuote() {
    // Prevent state effect being fired off the back of this event
    this.sendQuotePanel.emit(this.sendQuoteModel);
    this.isTranslationNeeded = true;
    this.attachedFiles = []; // Clear out our copy of the attached files if they want to send again
    this.updateTotalFileSize(); // Update total file size (should be 0)
    this.contactSelectComponent.clearSelectedContacts();
  }

  startEditSubject() {
    this.translateTemplate();
    this.editingSubject = true;
    setTimeout(() => {
      // For some reason this doesn't work if called inline but always works with 0 timeout
      this.selectVendorQuoteTitleInput();
    }, 0);
  }

  endEditSubject() {
    this.sendQuoteModel.subject = this.sendQuoteModel.subject.trim();

    if (this.submitQuoteForm?.form.controls['send-quote-title'].valid) {
      this.editingSubject = false;
    }
  }

  selectVendorQuoteTitleInput() {
    if (this.titleEdit) {
      this.titleEdit.nativeElement.getElementsByTagName('input')[0].select();
    }
  }

  // Custom "trackBy" function as *ngFor was having weird issues without this
  // https://github.com/angular/angular/issues/10423 (<-- link which helped)
  indexTracker(index: number, value: any) {
    return index;
  }

  uploadedFilesChange(event) {
    const eventFiles: File[] = event.srcElement.files;
    for (let i = 0; i < eventFiles.length; i++) {
      this.processFileForModel(eventFiles[i]);
    }
    this.additionalAttachmentUpload.nativeElement.value = null; // "Clear" the file input after so this change event always fires, needed for user to delete/upload same file again
  }

  async processFileForModel(file: File) {
    // Check if file already exists, if not add it
    let exists = false;
    for (let i = 0; i < this.sendQuoteModel.attachments.length; i++) {
      if (this.sendQuoteModel.attachments[i].fileName === file.name) {
        exists = true;
        i = this.sendQuoteModel.attachments.length;
      }
    }

    if (exists) {
      //console.log("Duplicate file '" + file.name + "' already attached to quote request");
      return;
    } else {
      this.convertToBase64String(file).then((result) => {
        this.sendQuoteModel.attachments.push({
          fileName: file.name,
          fileData: <string>result,
        });
        this.attachedFiles.push(file);
        this.updateTotalFileSize();
      });
    }
  }

  deleteAttachment(fileIndex: number) {
    this.sendQuoteModel.attachments.splice(fileIndex, 1);
    this.attachedFiles.splice(fileIndex, 1);
    this.updateTotalFileSize();
  }

  convertToBase64String(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file); // This converts to base64 string (with some extra stuff in front)
      reader.onload = () => {
        let stringResult = <string>reader.result;
        stringResult = stringResult.substring(stringResult.indexOf(',') + 1); // Strips out preceding info in base64 string
        resolve(stringResult);
      };
      reader.onerror = (error) => reject(error);
    });
  }

  checkFileSizeLimit(file: File) {
    const sizeMB = this.convertToMB(file.size);
    return sizeMB;
  }

  convertToMB(bytes: number) {
    const sizeKB = bytes / 1024;
    const sizeMB = sizeKB / 1024;
    return sizeMB;
  }

  updateTotalFileSize(): number {
    let accumulatedVal = 0;

    for (let i = 0; i < this.attachedFiles.length; i++) {
      accumulatedVal += this.attachedFiles[i].size;
    }

    this.totalFileSizeMB = this.convertToMB(accumulatedVal);
    return accumulatedVal;
  }

  allFilesUnderLimit() {
    for (const file of this.attachedFiles) {
      if (this.checkFileSizeLimit(file) > 10) return false;
    }
    return true;
  }

  translateTemplate() {
    if (this.isTranslationNeeded) {
      this.sendQuoteModel.htmlContent = this.translocoService.translate('summary.template', {
        name: this.sendQuoteModel.fromName,
        email: this.sendQuoteModel.fromAddress,
      });
      this.sender = { name: this.sendQuoteModel.fromName, email: this.sendQuoteModel.fromAddress };
    }
  }

  nameChanged(event) {
    this.isTranslationNeeded = false;
    if (!this.sendQuoteModel.fromName) {
      return;
    }
    if (this.sendQuoteModel.htmlContent.toLocaleLowerCase().includes(this.sender.name.toLocaleLowerCase())) {
      this.sendQuoteModel.htmlContent = this.replaceAll(
        this.sendQuoteModel.htmlContent,
        this.sender.name,
        this.sendQuoteModel.fromName
      );
    }
    this.sender.name = this.sendQuoteModel.fromName;
  }

  emailChanged(event) {
    this.isTranslationNeeded = false;
    if (!this.sendQuoteModel.fromAddress) {
      return;
    }
    if (this.sendQuoteModel.htmlContent.toLocaleLowerCase().includes(this.sender.email.toLocaleLowerCase())) {
      this.sendQuoteModel.htmlContent = this.replaceAll(
        this.sendQuoteModel.htmlContent,
        this.sender.email,
        this.sendQuoteModel.fromAddress
      );
    }
    this.sender.email = this.sendQuoteModel.fromAddress;
  }

  onSelectedContactsChange(event) {
    const contacts = event.map((contact) => {
      let name = [contact.firstName, contact.lastName].join(' ');
      if (contact.company) {
        name = [name, `(${contact.company})`].join(' ');
      }
      name = name.trim();
      if (name === '') {
        name = contact.email;
      }
      return {
        vendorName: name.trim(),
        vendorEmail: contact.email?.trim(),
      };
    });
    this.sendQuoteModel.vendors = contacts;
  }

  onFormContactChanged(formChanged: any) {
    this.contactsPanelFormChanged.emit(formChanged.isChangedForm);
  }

  onCreateNewContact(event) {
    this.selectedContactForPanel = {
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
    this.stateService.openContactsPanel();
  }

  onCloseContactsPanel() {
    this.stateService.closeContactsPanel();
  }

  onSaveContact(contact) {
    this.stateService.saveContact(contact);
    this.contactSelectComponent.onContactOnTheFlyCreated(contact);
  }

  // Helper function to work around JS not having a replace all function (yet)
  replaceAll(sourceString, searchValue, replaceValue) {
    const regExp = new RegExp(this.escapeRegExp(searchValue), 'ig');
    return sourceString.replace(regExp, replaceValue);
  }

  // Fixes replacing strings which contain RegEx-sensitive characters, as per https://stackoverflow.com/a/6969486/12881456
  escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
  }

  // Complex fix for weird textarea enter issue. Shift-enter works, but isn't a good option for our users.
  // Code below forcibly injects newline upon pressing enter. If you are able to resolve this, please feel free.
  textAreaKeyUp(event) {
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.key === 'Enter' && !keyEvent.shiftKey) {
      const textArea = document.getElementById('send-quote-message') as HTMLInputElement;

      const newText = '\n';
      const start = textArea.selectionStart;
      const end = textArea.selectionEnd;
      const text = textArea.value;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      textArea.value = before + newText + after;
      textArea.selectionStart = textArea.selectionEnd = start + newText.length;
      textArea.focus();
    }

    if (this.isQuoteMessageInvalid) {
      this.isQuoteMessageInvalid = this.isTextAreaEmpty();
    }
  }

  isTextAreaEmpty(): boolean {
    const textArea = document.getElementById('send-quote-message') as HTMLInputElement;
    return textArea.value.trim() ? false : true;
  }

  private createQuoteModel(fromName: string, fromAddress: string): MantaEmailRequest {
    return {
      subject: '',
      fromName,
      fromAddress,
      vendors: [{ vendorName: '', vendorEmail: '' }],
      htmlContent: null,
      attachments: [],
    } as MantaEmailRequest;
  }

  private initializeNewQuoteModel() {
    if (this.useNewProfilePanel()) {
      const profile = this.userProfileApi.profile();
      const firstName = profile.firstName ?? '';
      const lastName = profile.lastName ?? '';
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const email = profile.email ?? '';
      this.sendQuoteModel = this.createQuoteModel(fullName, email);
    } else {
      const user = this.authenticateApi.sessionToken();
      this.sendQuoteModel = this.createQuoteModel(user.name, user.email);
    }
  }
}
