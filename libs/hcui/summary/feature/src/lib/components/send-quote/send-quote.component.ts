import { Component, OnInit, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { ContactSelectComponent } from '@hcworkspace/shared/contacts/ui';
import { EstimateLineItemSummaryService, MantaEmailRequest, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { Router } from '@angular/router';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { QuoteCreateRequestModel } from 'libs/hcui/summary/data-access/src/lib/models/quote-create-request.model';
import { QuoteSupplierModel } from 'libs/hcui/summary/data-access/src/lib/models/quote-supplier.model';

@Component({
  selector: 'mep-send-quote',
  templateUrl: './send-quote.component.html',
  styleUrls: ['./send-quote.component.scss']
})
export class SendQuoteComponent implements OnInit {
  @Output() closeSendQuotePanel = new EventEmitter<any>();
  @Output() sendQuotePanel = new EventEmitter<any>();

  @Input() showSendQuotePanel: boolean;
  @Input() sendQuoteModel: MantaEmailRequest;
  @Input() numSelected: number;
  @Input() selectedItemIds: string[][] = [];

  @ViewChild('sendQuoteTitle') titleEdit: ElementRef;
  @ViewChild('additionalAttachmentUpload') additionalAttachmentUpload: ElementRef;
  @ViewChild(NgForm, { static: true }) submitQuoteForm: NgForm;
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  editingSubject = false;
  isTranslationNeeded = true;
  isQuoteMessageInvalid = false;

  sender: { name: string, email: string };

  vendorList;
  attachedFiles: File[] = []; // Separate array of the raw (pre-base64 conversion) "File" types so we can keep track of their size
  totalFileSizeMB = 0;

  maxNumAttachments = 50; // Currently 50 but made this a variable so we don't have to ctrl+f 50 everywhere if we change this

  contacts$: Observable<Contact[]> = this.stateService.contacts$;

  estimate: Estimate;
  accountName = '';

  constructor(
    private translocoService: TranslocoService,
    private summaryFacade: SummaryFacade,
    estimatesFacade: EstimatesFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private stateService: StateService,
    private router: Router
  ) {
    estimatesFacade.selectedEstimate$.pipe(take(1)).subscribe(estimate => this.estimate = estimate);
    stateService.selectedCustomer$.pipe(take(1)).subscribe(customer => this.accountName = customer.accountName);
  }

  ngOnInit() {
    this.stateService.isFeatureContacts$.pipe(take(1)).subscribe(isFeatureContacts$ => {
      if (isFeatureContacts$) {
        this.summaryFacade.loadContacts();
      }
    });

    this.translateTemplate();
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
    if (this.estimate.version >= 2) {
      // Use new EstimateLineItem service
      this.createAndSendQuoteRequest();
    }
    else {
      // Prevent state effect being fired off the back of this event
      this.sendQuotePanel.emit(this.sendQuoteModel);
    }

    this.isTranslationNeeded = true;
    this.attachedFiles = []; // Clear out our copy of the attached files if they want to send again
    this.updateTotalFileSize(); // Update total file size (should be 0)
    this.contactSelectComponent.clearSelectedContacts();
  }

  private createAndSendQuoteRequest() {
    // Flatten the selected item Ids into a single array
    const itemIds: string[] = [];
    this.selectedItemIds.forEach(ids => ids.forEach(id => itemIds.push(id)));

    // Convert list of vendors into list of suppliers
    const suppliers: QuoteSupplierModel[] = [];
    this.sendQuoteModel.vendors.forEach(vendor => suppliers.push({ supplierName: vendor.vendorName, supplierEmail: vendor.vendorEmail }));

    const quoteCreateRequest: QuoteCreateRequestModel = {
      customerName: this.accountName,

      estimateId: this.estimate.id,
      estimateNumber: this.estimate.estimateid,
      estimateName: this.estimate.name,

      quoteName: this.sendQuoteModel.subject,

      estimateLineItemIds: itemIds,
      suppliers: suppliers,

      dueDate: this.sendQuoteModel.dueDate,

      fromAddress: this.sendQuoteModel.fromAddress,
      fromName: this.sendQuoteModel.fromName,

      htmlContent: this.sendQuoteModel.htmlContent,

      attachments: this.sendQuoteModel.attachments
    }

    this.lineItemSummaryService.createAndSendQuote(quoteCreateRequest).subscribe();
  }

  addVendor() {
    this.sendQuoteModel.vendors.push(
      {
        vendorName: '',
        vendorEmail: ''
      }
    );
  }

  deleteVendor(index) {
    // Check for valid index, simply do nothing if index is invalid
    if (index < 0 || index > this.sendQuoteModel.vendors.length - 1) {
      return;
    }

    this.sendQuoteModel.vendors.splice(index, 1);
  }

  startEditSubject() {
    this.translateTemplate();
    this.editingSubject = true;
    setTimeout(() => { // For some reason this doesn't work if called inline but always works with 0 timeout
      this.selectVendorQuoteTitleInput();
    }, 0);
  }

  endEditSubject() {
    if (this.submitQuoteForm.form.controls['send-quote-title'].valid) {
      this.editingSubject = false;
    }
    else {
      this.selectVendorQuoteTitleInput();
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
    }
    else {
      this.convertToBase64String(file).then(result => {
        this.sendQuoteModel.attachments.push({
          fileName: file.name,
          fileData: <string>result
        }
        );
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
        let stringResult = (<string>reader.result);
        stringResult = stringResult.substring(stringResult.indexOf(',') + 1); // Strips out preceding info in base64 string
        resolve(stringResult);
      }
      reader.onerror = error => reject(error);
    });
  }

  checkFileSizeLimit(file: File) {
    const sizeMB = this.convertToMB(file.size);
    return sizeMB;
  }

  convertToMB(bytes: number) {
    const sizeKB = (bytes / 1024);
    const sizeMB = (sizeKB / 1024);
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
      this.sendQuoteModel.htmlContent = this.translocoService.translate('summary.template',
        { name: this.sendQuoteModel.fromName, email: this.sendQuoteModel.fromAddress });
      this.sender = { name: this.sendQuoteModel.fromName, email: this.sendQuoteModel.fromAddress };
    }
  }

  nameChanged(event) {
    this.isTranslationNeeded = false;
    if (!this.sendQuoteModel.fromName) {
      return;
    }
    if (this.sendQuoteModel.htmlContent.toLocaleLowerCase().includes(this.sender.name.toLocaleLowerCase())) {
      this.sendQuoteModel.htmlContent = this.replaceAll(this.sendQuoteModel.htmlContent, this.sender.name, this.sendQuoteModel.fromName);
    }
    this.sender.name = this.sendQuoteModel.fromName;
  }

  emailChanged(event) {
    this.isTranslationNeeded = false;
    if (!this.sendQuoteModel.fromAddress) {
      return;
    }
    if (this.sendQuoteModel.htmlContent.toLocaleLowerCase().includes(this.sender.email.toLocaleLowerCase())) {
      this.sendQuoteModel.htmlContent = this.replaceAll(this.sendQuoteModel.htmlContent, this.sender.email, this.sendQuoteModel.fromAddress);
    }
    this.sender.email = this.sendQuoteModel.fromAddress;
  }

  onSelectedContactsChange(event) {
    const contacts = event.map(contact => {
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
        vendorEmail: contact.email.trim()
      }
    });
    this.sendQuoteModel.vendors = contacts;
  }

  onCreateNewContact(event) {
    this.router.navigate([{ outlets: { 'create-contact-popup': ['contact'] } }]);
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
      textArea.value = (before + newText + after);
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
}
