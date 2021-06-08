import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SendQuoteComponent } from './send-quote.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { FormsModule, NgForm, NG_ASYNC_VALIDATORS, AbstractControl, FormBuilder } from '@angular/forms';
import { Directive, forwardRef, Input, ElementRef, Component, Inject } from '@angular/core';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { StateService } from '../../application-services/state.service';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { FeatureToggleDirective } from 'ngx-feature-toggle';
import { MockDirective } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { Contact } from '@hcworkspace/data-models/estimate-models';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[uniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorStubDirective),
      multi: true,
    },
  ],
})
class UniqueQuoteNameValidatorStubDirective {
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') originalName;
  validate = (control: AbstractControl) =>
    control.value === 'NON-UNIQUE-SUBJECT' ? of({ uniqueName: true }) : of(null);
}

describe('SendQuoteComponent', () => {
  let component: SendQuoteComponent;
  let fixture: ComponentFixture<SendQuoteComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() { },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const summaryFacadeStub = <any>{
    loadContacts() { },
  };

  @Component({ selector: 'mep-contact-select', template: '' })
  class ContactSelectStubComponent {
    @Input() contacts$;
  }

  @Component({ selector: 'mep-contacts-panel', template: '' })
  class ContactsPanelStubComponent {
    @Input() isSpinnerVisible: boolean;
    @Input() isPanelOpen: boolean;
    @Input() width: number;
    @Input() selectedContact: Contact;
  }

  const stateServiceStub = <any>{
    get contacts$() {
      return of([]);
    },
    get isContactsPanelVisible$() {
      return of(false);
    },
    isContactsSpinnerVisible$: of(false),
    get alterActionContactStatus$() {
      return of(false);
    },
    selectedEstimate$: of({}),
    selectedCustomer$: of({}),
    openContactsPanel() {},
    closeContactsPanel() {},
    saveContact(contact) {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        SendQuoteComponent,
        UniqueQuoteNameValidatorStubDirective,
        ContactSelectStubComponent,
        ContactsPanelStubComponent,
        MockDirective(FeatureToggleDirective),
      ],
      imports: [
        FormsModule,
        TranslocoModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterTestingModule,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    const sendQuoteModel = {
      subject: 'Vendor Quote',
      fromName: '',
      fromAddress: '',
      vendors: [
        {
          vendorName: '',
          vendorEmail: '',
        },
      ],
      textContent: '',
      htmlContent: '',
      estimateName: '',
      tenantName: '',
      summaryView: null,
      attachments: [],
      id: '',
      estimateId: '',
      dueDate: null,
      estimate: null,
      drawings: [],
    };

    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    const contactSelectViewChildSpyObj = jasmine.createSpyObj('ContactSelectComponent', [
      'clearSelectedContacts',
      'validateSelectedContacts',
    ]);
    component.contactSelectComponent = contactSelectViewChildSpyObj;
    component.sendQuoteModel = sendQuoteModel;
    component.isTranslationNeeded = true;

    const fb = new FormBuilder();
    const formGroup = fb.group({
      'send-quote-title': {
        valid: true,
      },
    });
    component.submitQuoteForm = <NgForm>{
      form: formGroup,
    };

    jasmine.getEnv().allowRespy(true);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should put the quote name into edit mode on load when no quote name has been provided', () => {
    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    component.sendQuoteModel = <any>{};
    spyOn(component, 'startEditSubject');

    fixture.detectChanges();

    expect(component.startEditSubject).toHaveBeenCalled();
  });

  it('cancelSendQuote should emit to close the send quote panel', () => {
    spyOn(component.closeSendQuotePanel, 'emit');
    component.cancelSendQuote();
    expect(component.closeSendQuotePanel.emit).toHaveBeenCalledWith('close');
  });

  it('cancelSendQuote should set isTranslationNeeded to true', () => {
    // to stop any unintended effects of closeSendQuotePanel
    spyOn(component.closeSendQuotePanel, 'emit');
    component.isTranslationNeeded = false;
    component.cancelSendQuote();
    expect(component.isTranslationNeeded).toBe(true);
  });

  describe('sendQuote', () => {
    it('should emit the send quote model', () => {
      spyOn(component.sendQuotePanel, 'emit');
      component.sendQuote();
      expect(component.sendQuotePanel.emit).toHaveBeenCalledWith(component.sendQuoteModel);
    });

    it('should set isTranslationNeeded to true', () => {
      // to stop any actual email from being sent
      spyOn(component.sendQuotePanel, 'emit');
      component.isTranslationNeeded = false;
      component.sendQuote();
      expect(component.isTranslationNeeded).toBe(true);
    });

    it('should call clearSelectedContacts method from contactSelectComponent ViewChild once the quote has been sent', () => {
      const contactSelectViewChildSpy = spyOn(component.contactSelectComponent, 'clearSelectedContacts');
      component.sendQuote();
      expect(contactSelectViewChildSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('nameChanged should set isTranslationNeeded to false', () => {
    component.sender = { name: 'test', email: null };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.nameChanged(null);
    expect(component.isTranslationNeeded).toBe(false);
  });

  it('nameChanged should set sender.name to a new value if fromName is truthy', () => {
    component.sender = { name: 'test', email: null };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromName = 'name';
    component.nameChanged(null);
    expect(component.sender.name).toBe('name');
  });

  it('nameChanged should not set sender.name to a new value if fromName is non-truthy', () => {
    component.sender = { name: 'test', email: null };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromName = null;
    component.nameChanged(null);
    expect(component.sender.name).toBe('test');
  });

  it('nameChanged should update htmlContent if it contains sender name and fromName is truthy', () => {
    component.sender = { name: 'lorem', email: null };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromName = 'name';
    component.nameChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe('name ipsum');
  });

  it('nameChanged should not update htmlContent if it contains sender name and fromName is non-truthy', () => {
    component.sender = { name: 'lorem', email: null };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromName = null;
    component.nameChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe('lorem ipsum');
  });

  it('emailChanged should set isTranslationNeeded to false', () => {
    component.sender = { name: null, email: 'test' };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.emailChanged(null);
    expect(component.isTranslationNeeded).toBe(false);
  });

  it('emailChanged should set sender.email to a new value if fromAddress is truthy', () => {
    component.sender = { name: null, email: 'test' };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromAddress = 'email';
    component.emailChanged(null);
    expect(component.sender.email).toBe('email');
  });

  it('emailChanged should not set sender.email to a new value if fromAddress is non-truthy', () => {
    component.sender = { name: null, email: 'test' };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromAddress = null;
    component.emailChanged(null);
    expect(component.sender.email).toBe('test');
  });

  it('emailChanged should update htmlContent if it contains sender email and fromAddress is truthy', () => {
    component.sender = { name: null, email: 'lorem' };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromAddress = 'email';
    component.emailChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe('email ipsum');
  });

  it('emailChanged should not update htmlContent if it contains sender email and fromAddress is non-truthy', () => {
    component.sender = { name: null, email: 'lorem' };
    component.sendQuoteModel.htmlContent = 'lorem ipsum';
    component.sendQuoteModel.fromAddress = null;
    component.emailChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe('lorem ipsum');
  });

  it('translateTemplate should set sender properties if isTranslationNeeded is true', () => {
    component.translateTemplate();
    expect(component.sender.name).toBe(component.sendQuoteModel.fromName);
    expect(component.sender.email).toBe(component.sendQuoteModel.fromAddress);
  });

  it('translateTemplate should not set sender properties if isTranslationNeeded is false', () => {
    fixture.detectChanges();
    component.isTranslationNeeded = false;
    component.translateTemplate();
    expect(component.sender.name).toBeFalsy();
    expect(component.sender.email).toBeFalsy();
  });

  it('onSelectedContactsChange should set vendors in send quote model', () => {
    const contacts = [
      { id: '1', firstName: 'Alan', lastName: 'Harper', email: 'alan.harper@trimble.com', company: 'Trimble' },
      { id: '2', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@gmail.com', company: '' },
      { id: '3', firstName: '', lastName: '', email: 'mike.ralph@gmail.com', company: 'Trimble' },
      { id: '4', firstName: '', lastName: '', email: 'mike.ralph@gmail.com', company: '' },
      { id: '5', firstName: '', lastName: '', email: '  mike.ralph@gmail.com  ', company: '' },
      { id: '6', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@gmail.com', company: null },
      { id: '7', firstName: 'Mike', lastName: 'Ralph', email: null, company: 'Trimble' },
      { id: '8', firstName: 'Mike', lastName: 'Ralph', email: null, company: null },
    ];
    const vendors = [
      { vendorName: 'Alan Harper (Trimble)', vendorEmail: 'alan.harper@trimble.com' },
      { vendorName: 'Mike Ralph', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: '(Trimble)', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'mike.ralph@gmail.com', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'mike.ralph@gmail.com', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'Mike Ralph', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'Mike Ralph (Trimble)', vendorEmail: undefined },
      { vendorName: 'Mike Ralph', vendorEmail: undefined },
    ];

    component.onSelectedContactsChange(contacts);

    expect(component.sendQuoteModel.vendors).toEqual(vendors);
  });

  
  it('should reset contact panel when alter action succeed', () => {
    spyOnProperty(stateServiceStub, 'alterActionContactStatus$').and.returnValue(of(true));

    const contactsPanelComponent = jasmine.createSpyObj('ContactsPanelComponent', ['reset']);
    component.contactsPanel = contactsPanelComponent;
    fixture.detectChanges();

    expect(contactsPanelComponent.reset).toHaveBeenCalled();
  });

  it('should emit contactsPanelFormChanged event when call onFormContactChanged', () => {
    const contactsPanelFormChangedSpy = spyOn(component.contactsPanelFormChanged, 'emit');

    component.onFormContactChanged({ isChangedForm: true});

    expect(contactsPanelFormChangedSpy).toHaveBeenCalledWith(true);
  });

  it('should open the contacts side panel and set the selected contact to empty values when call onCreateNewContact()', () => {
    spyOn(stateServiceStub, 'openContactsPanel');
    spyOnProperty(stateServiceStub, 'isContactsPanelVisible$').and.returnValue(of(true));
    const expectedContact: Contact = {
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

    component.onCreateNewContact({});

    expect(stateServiceStub.openContactsPanel).toHaveBeenCalled();
    expect(component.selectedContactForPanel).toEqual(expectedContact);
  });

  it('should close the contacts side panel', () => {
    spyOn(stateServiceStub, 'closeContactsPanel');

    component.onCloseContactsPanel();

    expect(stateServiceStub.closeContactsPanel).toHaveBeenCalledTimes(1);
  });

  it('should save the contact created on the fly', () => {
    const contact: Contact = {
      id: '123',
      firstName: 'John',
      lastName: 'Smith',
      email: 'email@email.com',
      phoneNumber: '',
      company: 'Trimble',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    spyOn(stateServiceStub, 'saveContact');
    const contactSelectComponent = jasmine.createSpyObj('ContactSelectComponent', ['onContactOnTheFlyCreated']);
    component.contactSelectComponent = contactSelectComponent;

    component.onSaveContact(contact);

    expect(stateServiceStub.saveContact).toHaveBeenCalledTimes(1);
    expect(stateServiceStub.saveContact).toHaveBeenCalledWith(contact);
    expect(contactSelectComponent.onContactOnTheFlyCreated).toHaveBeenCalledWith(contact);
  });

  it('replaceAll should replace lowercase values with uppercase values', () => {
    const source = 'The quick brown fox jumped over the lazy dog';
    const search = 'fox';
    const replace = 'SHEEP';
    const result = component.replaceAll(source, search, replace);
    expect(result).toContain('SHEEP');
  });

  it('replaceAll should replace uppercase values with lowercase values', () => {
    const source = 'The quick brown FOX jumped over the lazy dog';
    const search = 'fox';
    const replace = 'sheep';
    const result = component.replaceAll(source, search, replace);
    expect(result).toContain('sheep');
  });

  it('replaceAll should replace all instances of a search string', () => {
    const source = 'The quick brown fox jumped over the lazy dog';
    const search = 'the';
    const replace = 'split';
    const result = component.replaceAll(source, search, replace);
    expect(result.split('split').length).toBe(3);
  });

  it('replaceAll should replace all instances of a search string with regex operators', () => {
    const source = 'The! quick+ brown#/@ ?*fox [jumped ]over, the! \tlazy \r\ndog';
    const search = 'the!';
    const replace = 'split';
    const result = component.replaceAll(source, search, replace);
    expect(result.split('split').length).toBe(3);
  });

  describe('textAreaKeyUp', () => {
    it('textAreaKeyUp should focus the textArea on enter press', () => {
      const keyEvent = new KeyboardEvent('keyup', { key: 'Enter' });
      const textArea = document.createElement('textarea');
      document.getElementById = jasmine.createSpy().and.returnValue(textArea);
      const focusSpy = spyOn(document.getElementById('send-quote-message'), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should not focus the textArea on backspace press', () => {
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const textArea = document.createElement('textarea');
      document.getElementById = jasmine.createSpy().and.returnValue(textArea);
      const focusSpy = spyOn(document.getElementById('send-quote-message'), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).not.toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is true', () => {
      component.isQuoteMessageInvalid = true;
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const functionSpy = spyOn(component, 'isTextAreaEmpty');

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is false', () => {
      component.isQuoteMessageInvalid = false;
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const functionSpy = spyOn(component, 'isTextAreaEmpty');

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).not.toHaveBeenCalled();
    });
  });

  it('startEditSubject should call translateTemplate', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.startEditSubject();

    expect(translationSpy).toHaveBeenCalled();
  });

  it('startEditSubject should change editingSubject to true', () => {
    component.editingSubject = false;
    component.startEditSubject();
    expect(component.editingSubject).toEqual(true);
  });

  it('endEditSubject should change editingSubject to false if it is not empty', () => {
    component.editingSubject = true;
    component.sendQuoteModel.subject = 'Test Subject';

    component.endEditSubject();

    expect(component.editingSubject).toEqual(false);
  });

  it('endEditSubject should NOT change editingSubject to false if it is empty', () => {
    component.editingSubject = true;
    component.sendQuoteModel.subject = '';

    component.endEditSubject();

    expect(component.editingSubject).toEqual(true);
  });

  it('endEditSubject should NOT change editingSubject to false if it contains only whitespace', () => {
    component.editingSubject = true;
    component.sendQuoteModel.subject = '   ';

    component.endEditSubject();

    expect(component.editingSubject).toEqual(true);
  });

  describe('submitForm', () => {
    it('it should block submission if the contact selection is invalid', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      const contactSelectViewChildSpy = spyOn(
        component.contactSelectComponent,
        'validateSelectedContacts'
      ).and.returnValue(false);

      expect(component.submitForm(testForm)).toBe(false);
      expect(contactSelectViewChildSpy).toHaveBeenCalledTimes(1);
    });

    it('should block submission if form is not valid', () => {
      const testForm = <NgForm>{
        valid: false,
        value: {},
      };

      spyOn(component.contactSelectComponent, 'validateSelectedContacts').and.returnValue(true);
      component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);

      const result = component.submitForm(testForm);
      expect(result).toBeFalsy();
    });

    it('should allow submission if form is valid', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      spyOn(component.contactSelectComponent, 'validateSelectedContacts').and.returnValue(true);
      component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);
      component.totalFileSizeMB = 0;

      const result = component.submitForm(testForm);
      expect(result).toBeTruthy();
    });

    it('should block submission with if text has not been entered', () => {
      const testForm = <NgForm>{
        valid: false,
        value: {},
      };

      spyOn(component.contactSelectComponent, 'validateSelectedContacts').and.returnValue(true);
      component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(true);

      const result = component.submitForm(testForm);
      expect(result).toBeFalsy();
    });

    it('should allow submission if text has been entered', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      spyOn(component.contactSelectComponent, 'validateSelectedContacts').and.returnValue(true);
      component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);

      const result = component.submitForm(testForm);
      expect(result).toBeTruthy();
    });
  });

  describe('isTextAreaEmpty', () => {
    it('isTextAreaEmpty should return true if the text area is empty', () => {
      const textArea = document.createElement('textarea');
      const textAreaSpy = spyOn(document, 'getElementById').and.returnValue(textArea);
      const result = component.isTextAreaEmpty();
      expect(textAreaSpy).toHaveBeenCalledWith('send-quote-message');
      expect(result).toBe(true);
    });

    it('isTextAreaEmpty should return false if the text area is not empty', () => {
      const textArea = document.createElement('textarea');
      const textAreaSpy = spyOn(document, 'getElementById').and.returnValue(textArea);
      textArea.value = 'text';
      const result = component.isTextAreaEmpty();
      expect(textAreaSpy).toHaveBeenCalledWith('send-quote-message');
      expect(result).toBe(false);
    });
  });

  it('indexTracker should return the index (first argument)', () => {
    const test1 = component.indexTracker(4, 'avnzvne');
    expect(test1).toEqual(4);

    const test2 = component.indexTracker(0, {});
    expect(test2).toEqual(0);

    const test3 = component.indexTracker(42, 'vmygcmcyk');
    expect(test3).toEqual(42);
  });

  it('uploadedFilesChange should call processFileForModel for each file', () => {
    const mockEvent = {
      srcElement: {
        files: [{}, {}, {}],
      },
    };

    const mockEl = {
      nativeElement: {
        value: null,
      },
    };

    component.additionalAttachmentUpload = mockEl;

    spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.processFileForModel).toHaveBeenCalledTimes(3);
  });

  it("uploadedFilesChange should null the additionalAttachmentUpload element's value so change event fires on reupload of same file", () => {
    const mockEvent = {
      srcElement: {
        files: [{}, {}, {}],
      },
    };

    const mockEl = {
      nativeElement: {
        value: 'RANDOM VALUEEEE',
      },
    };

    component.additionalAttachmentUpload = mockEl;

    spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.additionalAttachmentUpload.nativeElement.value).toBeNull();
  });

  it('processFileForModel should call convertToBase64 for each *new* file', async () => {
    const mockFile1 = new File([], 'mockFile1');
    const mockFile2 = new File([], 'mockFile2');
    const mockFile3 = new File([], 'mockFile3');

    spyOn(component, 'convertToBase64String').and.returnValue(Promise.resolve('TestStringData'));

    await component.processFileForModel(mockFile1);

    expect(component.convertToBase64String).toHaveBeenCalled();
    expect(component.sendQuoteModel.attachments.length).toEqual(1);

    await component.processFileForModel(mockFile1); // File has the same name, it should still only have 1 attachment
    expect(component.sendQuoteModel.attachments.length).toEqual(1);

    await component.processFileForModel(mockFile2);
    expect(component.sendQuoteModel.attachments.length).toEqual(2);

    await component.processFileForModel(mockFile3);
    expect(component.sendQuoteModel.attachments.length).toEqual(3);
  });

  it('deleteAttachment should remove the attachment at the index', async () => {
    const mockFile1 = new File([], 'mockFile1');
    const mockFile2 = new File([], 'mockFile2');
    const mockFile3 = new File([], 'mockFile3');

    spyOn(component, 'convertToBase64String').and.returnValue(Promise.resolve('TestStringData'));

    await component.processFileForModel(mockFile1);

    expect(component.convertToBase64String).toHaveBeenCalled();
    expect(component.sendQuoteModel.attachments.length).toEqual(1);

    component.deleteAttachment(0);

    expect(component.sendQuoteModel.attachments.length).toEqual(0);

    await component.processFileForModel(mockFile2);
    await component.processFileForModel(mockFile3);

    expect(component.sendQuoteModel.attachments.length).toEqual(2);

    component.deleteAttachment(0);
    expect(component.sendQuoteModel.attachments[0]).toEqual({ fileName: 'mockFile3', fileData: 'TestStringData' });
  });

  it('checkFileSizeLimit should return value called', () => {
    const testFile = new File([], 'test.txt');
    spyOn(component, 'convertToMB').and.callThrough();

    const toTest = component.checkFileSizeLimit(testFile);

    expect(toTest).toEqual(0);
  });

  it('convertToMB should convert a number representing bytes to MB ((bytes/1024)/1024)', () => {
    const oneMB = 1 * 1024 * 1024;
    const testOneMB = component.convertToMB(oneMB);
    expect(testOneMB).toEqual(1);

    const testTwo = 42.4242 * 1024 * 1024;
    const testTwoVal = component.convertToMB(testTwo);
    expect(testTwoVal).toEqual(42.4242);

    const testThree = 0.002 * 1024 * 1024;
    const testThreeVal = component.convertToMB(testThree);
    expect(testThreeVal).toEqual(0.002);

    const testFour = 234.567 * 1024 * 1024;
    const testFourVal = component.convertToMB(testFour);
    expect(testFourVal).toEqual(234.567);
  });

  it('updateTotalFileSize should add up size of all attached files and call convertToMB with that number, update totalFileSizeMB', () => {
    const testFile1 = new File([], 'test1.txt');
    Object.defineProperty(testFile1, 'size', { value: 0.42 * 1024 * 1024, writable: false }); // Manually set size to .42 MB ('read only' property) so we can know what to expect

    const testFile2 = new File([], 'test2.txt');
    Object.defineProperty(testFile2, 'size', { value: 2 * 1024 * 1024, writable: false }); // Manually set size to 2 MB so we can know what to expect

    component.attachedFiles = [];
    component.attachedFiles.push(testFile1);
    component.attachedFiles.push(testFile2);

    spyOn(component, 'convertToMB').and.callThrough();
    const testVal = component.updateTotalFileSize();

    expect(component.convertToMB).toHaveBeenCalledWith(2.42 * 1024 * 1024);
    expect(testVal).toEqual(2.42 * 1024 * 1024);
    expect(component.totalFileSizeMB).toEqual(2.42);
  });

  it('allFilesUnderLimit should return true if all files are under 10MB in size, false otherwise', () => {
    // Empty test case
    component.attachedFiles = [];
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size < 10MB, should still be true
    const testFile1 = new File([], 'test1.txt');
    Object.defineProperty(testFile1, 'size', { value: 9.99 * 1024 * 1024, writable: false }); // Manually set size to 9.99 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile1);
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size == 10MB, should still be true
    const testFile2 = new File([], 'test2.txt');
    Object.defineProperty(testFile2, 'size', { value: 10 * 1024 * 1024, writable: false }); // Manually set size to 10.01 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile2);
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size > 10MB, should be false
    const testFile3 = new File([], 'test3.txt');
    Object.defineProperty(testFile3, 'size', { value: 10.01 * 1024 * 1024, writable: false }); // Manually set size to 10.01 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile3);
    expect(component.allFilesUnderLimit()).toBeFalsy();

    // Empty test case reset
    component.attachedFiles = [];
    expect(component.allFilesUnderLimit()).toBeTruthy();
  });

  it('should load contacts', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summarySpy = spyOn<any>(summaryFacade, 'loadContacts');

    fixture.detectChanges();

    expect(summarySpy).toHaveBeenCalledTimes(1);
  });

  it('addCustomEmailOnlyContactTag should return a contact object which contains just an id and an email with identical values', () => {
    const expectedContact: Contact = {
      id: 'mike.ralph@trimble.com',
      email: 'mike.ralph@trimble.com',
      phoneNumber: '',
      firstName: '',
      lastName: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const emailOnlyContact: Contact = component.addCustomEmailOnlyContactTag('mike.ralph@trimble.com');
    expect(emailOnlyContact).toEqual(expectedContact);
  });

  describe('ngOnDestroy', () => {
    it('should set alive flag to false', () => {
      component.alive = true;

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
    });

    it('should close contacts panel', () => {
      const closeContactsPanelSpy = spyOn(stateServiceStub, 'closeContactsPanel');

      component.ngOnDestroy();

      expect(closeContactsPanelSpy).toHaveBeenCalledTimes(1);
    });
  });
});
