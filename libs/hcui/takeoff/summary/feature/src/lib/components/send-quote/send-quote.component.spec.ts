import { Component, Directive, Input, forwardRef, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormBuilder, FormsModule, NG_ASYNC_VALIDATORS, NgForm } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { StateService, SummaryFacade } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { UserProfileApi, UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockDirective, MockService } from 'ng-mocks';
import { FeatureToggleDirective } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { SendQuoteComponent } from './send-quote.component';

@Directive({
  selector: '[mepUniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorStubDirective),
      multi: true,
    },
  ],
  standalone: false,
})
class UniqueQuoteNameValidatorStubDirective {
  @Input('mepUniqueQuoteName') originalName;
  validate = (control: AbstractControl) =>
    control.value === 'NON-UNIQUE-SUBJECT' ? of({ uniqueName: true }) : of(null);
}

describe('SendQuoteComponent', () => {
  let component: SendQuoteComponent;
  let fixture: ComponentFixture<SendQuoteComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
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
    loadContacts() {},
  };

  @Component({
    selector: 'mep-contact-select',
    template: '',
    standalone: false,
  })
  class ContactSelectStubComponent {
    @Input() contacts$;
  }

  @Component({
    selector: 'mep-contacts-panel',
    template: '',
    standalone: false,
  })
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
    alterActionContactStatus$: of(false),
    selectedEstimate$: of({}),
    customer$: of({}),
    openContactsPanel() {},
    closeContactsPanel() {},
    saveContact() {},
  };

  const sessionToken = signal<SessionToken>({
    name: 'Test User',
    email: 'test@example.com',
  } as SessionToken);

  const authenticateApiStub = <any>{
    sessionToken: sessionToken,
    userId$: of('test-user-id'),
    userId: 'test-user-id',
    accessToken$: of('test-token'),
    accessToken: 'test-token',
    userName$: of('Test User'),
    userName: 'Test User',
    userEmail: 'test@example.com',
    hasIdToken$: of(true),
    validAuthentication$: of(true),
    hasIdToken: true,
    isAuthenticated$: of(true),
  };

  const userProfileApiStub = MockService(UserProfileApi, {
    profile: signal(null),
  });

  const featureFlagsApiStub = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  const userProfileConfigServiceStub = MockService(UserProfileConfigService, {
    isNewUserProfileEnabled: signal(false),
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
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
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        { provide: UserProfileApi, useValue: userProfileApiStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: UserProfileConfigService, useValue: userProfileConfigServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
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
    const contactSelectViewChildSpyObj: Partial<ContactSelectComponent> = {
      clearSelectedContacts: jest.fn(),
      validateSelectedContacts: jest.fn(),
    };

    component.contactSelectComponent = contactSelectViewChildSpyObj as ContactSelectComponent;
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
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should put the quote name into edit mode on load when no quote name has been provided', () => {
    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    component.sendQuoteModel = <any>{};
    jest.spyOn(component, 'startEditSubject');

    fixture.detectChanges();

    expect(component.startEditSubject).toHaveBeenCalled();
  });

  it('cancelSendQuote should emit to close the send quote panel', () => {
    jest.spyOn(component.closeSendQuotePanel, 'emit');
    component.cancelSendQuote();
    expect(component.closeSendQuotePanel.emit).toHaveBeenCalledWith('close');
  });

  it('cancelSendQuote should set isTranslationNeeded to true', () => {
    // to stop any unintended effects of closeSendQuotePanel
    jest.spyOn(component.closeSendQuotePanel, 'emit');
    component.isTranslationNeeded = false;
    component.cancelSendQuote();
    expect(component.isTranslationNeeded).toBe(true);
  });

  describe('sendQuote', () => {
    it('should emit the send quote model', () => {
      jest.spyOn(component.sendQuotePanel, 'emit');
      component.sendQuote();
      expect(component.sendQuotePanel.emit).toHaveBeenCalledWith(component.sendQuoteModel);
    });

    it('should set isTranslationNeeded to true', () => {
      // to stop any actual email from being sent
      jest.spyOn(component.sendQuotePanel, 'emit');
      component.isTranslationNeeded = false;
      component.sendQuote();
      expect(component.isTranslationNeeded).toBe(true);
    });

    it('should call clearSelectedContacts method from contactSelectComponent ViewChild once the quote has been sent', () => {
      const contactSelectViewChildSpy = jest.spyOn(component.contactSelectComponent, 'clearSelectedContacts');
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
    component.sender.name = '';
    component.sender.email = '';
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
    stateServiceStub.alterActionContactStatus$ = of(true);

    const contactsPanelComponent = {
      reset: jest.fn(),
    };
    component.contactsPanel = contactsPanelComponent;
    fixture.detectChanges();

    expect(contactsPanelComponent.reset).toHaveBeenCalled();
  });

  it('should emit contactsPanelFormChanged event when call onFormContactChanged', () => {
    const contactsPanelFormChangedSpy = jest.spyOn(component.contactsPanelFormChanged, 'emit');

    component.onFormContactChanged({ isChangedForm: true });

    expect(contactsPanelFormChangedSpy).toHaveBeenCalledWith(true);
  });

  it('should open the contacts side panel and set the selected contact to empty values when call onCreateNewContact()', () => {
    jest.spyOn(stateServiceStub, 'openContactsPanel');
    jest.spyOn(stateServiceStub, 'isContactsPanelVisible$', 'get').mockReturnValue(of(true));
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
    jest.spyOn(stateServiceStub, 'closeContactsPanel');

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

    jest.spyOn(stateServiceStub, 'saveContact');
    const contactSelectComponent: Partial<ContactSelectComponent> = {
      onContactOnTheFlyCreated: jest.fn(),
    };

    component.contactSelectComponent = contactSelectComponent as ContactSelectComponent;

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
      document.getElementById = jest.fn().mockReturnValue(textArea);
      const focusSpy = jest.spyOn(document.getElementById('send-quote-message'), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should not focus the textArea on backspace press', () => {
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const textArea = document.createElement('textarea');
      document.getElementById = jest.fn().mockReturnValue(textArea);
      const focusSpy = jest.spyOn(document.getElementById('send-quote-message'), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).not.toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is true', () => {
      component.isQuoteMessageInvalid = true;
      const textArea = document.createElement('textarea');
      document.getElementById = jest.fn().mockReturnValue(textArea);
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const functionSpy = jest.spyOn(component, 'isTextAreaEmpty');

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is false', () => {
      component.isQuoteMessageInvalid = false;
      const textArea = document.createElement('textarea');
      document.getElementById = jest.fn().mockReturnValue(textArea);
      const keyEvent = new KeyboardEvent('keyup', { key: 'Backspace' });
      const functionSpy = jest.spyOn(component, 'isTextAreaEmpty');

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).not.toHaveBeenCalled();
    });
  });

  it('startEditSubject should call translateTemplate', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translocoService, 'translate');

    component.startEditSubject();

    expect(translationSpy).toHaveBeenCalled();
  });

  it('startEditSubject should change editingSubject to true', () => {
    component.editingSubject = false;
    component.startEditSubject();
    expect(component.editingSubject).toEqual(true);
  });

  it('endEditSubject should change editingSubject to false', () => {
    component.editingSubject = true;
    component.sendQuoteModel.subject = 'Test Subject';

    component.endEditSubject();

    expect(component.editingSubject).toEqual(false);
  });

  describe('submitForm', () => {
    it('it should block submission if the contact selection is invalid', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      const contactSelectViewChildSpy = jest
        .spyOn(component.contactSelectComponent, 'validateSelectedContacts')
        .mockReturnValue(false);

      expect(component.submitForm(testForm)).toBe(false);
      expect(contactSelectViewChildSpy).toHaveBeenCalledTimes(1);
    });

    it('should block submission if form is not valid', () => {
      const testForm = <NgForm>{
        valid: false,
        value: {},
      };

      jest.spyOn(component.contactSelectComponent, 'validateSelectedContacts').mockReturnValue(true);
      component.isTextAreaEmpty = jest.fn().mockReturnValue(false);

      const result = component.submitForm(testForm);
      expect(result).toBeFalsy();
    });

    it('should allow submission if form is valid', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      jest.spyOn(component.contactSelectComponent, 'validateSelectedContacts').mockReturnValue(true);
      component.isTextAreaEmpty = jest.fn().mockReturnValue(false);
      component.totalFileSizeMB = 0;

      const result = component.submitForm(testForm);
      expect(result).toBeTruthy();
    });

    it('should block submission with if text has not been entered', () => {
      const testForm = <NgForm>{
        valid: false,
        value: {},
      };

      jest.spyOn(component.contactSelectComponent, 'validateSelectedContacts').mockReturnValue(true);
      component.isTextAreaEmpty = jest.fn().mockReturnValue(true);

      const result = component.submitForm(testForm);
      expect(result).toBeFalsy();
    });

    it('should allow submission if text has been entered', () => {
      const testForm = <NgForm>{
        valid: true,
        value: {},
      };

      jest.spyOn(component.contactSelectComponent, 'validateSelectedContacts').mockReturnValue(true);
      component.isTextAreaEmpty = jest.fn().mockReturnValue(false);

      const result = component.submitForm(testForm);
      expect(result).toBeTruthy();
    });
  });

  describe('isTextAreaEmpty', () => {
    it('isTextAreaEmpty should return true if the text area is empty', () => {
      const textArea = document.createElement('textarea');
      const textAreaSpy = jest.spyOn(document, 'getElementById').mockReturnValue(textArea);
      const result = component.isTextAreaEmpty();
      expect(textAreaSpy).toHaveBeenCalledWith('send-quote-message');
      expect(result).toBe(true);
    });

    it('isTextAreaEmpty should return false if the text area is not empty', () => {
      const textArea = document.createElement('textarea');
      const textAreaSpy = jest.spyOn(document, 'getElementById').mockReturnValue(textArea);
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

    jest.spyOn(component, 'processFileForModel');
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

    jest.spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.additionalAttachmentUpload.nativeElement.value).toBeNull();
  });

  it('processFileForModel should call convertToBase64 for each *new* file', async () => {
    const mockFile1 = new File([], 'mockFile1');
    const mockFile2 = new File([], 'mockFile2');
    const mockFile3 = new File([], 'mockFile3');

    jest.spyOn(component, 'convertToBase64String').mockReturnValue(Promise.resolve('TestStringData'));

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

    jest.spyOn(component, 'convertToBase64String').mockReturnValue(Promise.resolve('TestStringData'));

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
    jest.spyOn(component, 'convertToMB');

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

    jest.spyOn(component, 'convertToMB');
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
    stateServiceStub.alterActionContactStatus$ = of(true);
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summarySpy = jest.spyOn(summaryFacade, 'loadContacts');

    fixture.detectChanges();

    expect(summarySpy).toHaveBeenCalledTimes(1);
  });

  describe('initializeNewQuoteModel behavior', () => {
    [
      { ff: false, config: false, scenario: 'feature flag is disabled' },
      { ff: true, config: false, scenario: 'config service is disabled' },
    ].forEach(({ ff, config, scenario }) => {
      it(`should initialize quote model with user data from AuthenticateApi when ${scenario}`, () => {
        jest.spyOn(featureFlagsApiStub, 'getFlagStatus').mockReturnValue(signal(ff));
        jest.spyOn(userProfileConfigServiceStub, 'isNewUserProfileEnabled').mockReturnValue(config);

        fixture = TestBed.createComponent(SendQuoteComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.sendQuoteModel.fromName).toBe('Test User');
        expect(component.sendQuoteModel.fromAddress).toBe('test@example.com');
      });
    });

    it('should initialize quote model with user data from UserProfileApi when both feature flag and config are enabled', () => {
      jest.spyOn(featureFlagsApiStub, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(userProfileConfigServiceStub, 'isNewUserProfileEnabled').mockReturnValue(true);
      jest.spyOn(userProfileApiStub, 'profile').mockReturnValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        profilePictureUrl: null,
        accountId: '123',
      });

      fixture = TestBed.createComponent(SendQuoteComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.sendQuoteModel.fromName).toBe('John Doe');
      expect(component.sendQuoteModel.fromAddress).toBe('john.doe@example.com');
    });

    it('should handle null/undefined profile properties from UserProfileApi when both flags are enabled', () => {
      jest.spyOn(featureFlagsApiStub, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(userProfileConfigServiceStub, 'isNewUserProfileEnabled').mockReturnValue(true);
      jest.spyOn(userProfileApiStub, 'profile').mockReturnValue({
        firstName: null,
        lastName: undefined,
        email: null,
        profilePictureUrl: null,
        accountId: '123',
      });

      fixture = TestBed.createComponent(SendQuoteComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.sendQuoteModel.fromName).toBe('');
      expect(component.sendQuoteModel.fromAddress).toBe('');
    });

    it('should trim whitespace when building full name from firstName and lastName', () => {
      jest.spyOn(featureFlagsApiStub, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(userProfileConfigServiceStub, 'isNewUserProfileEnabled').mockReturnValue(true);
      jest.spyOn(userProfileApiStub, 'profile').mockReturnValue({
        firstName: '  John  ',
        lastName: '  Doe  ',
        email: 'john.doe@example.com',
        profilePictureUrl: null,
        accountId: '123',
      });

      fixture = TestBed.createComponent(SendQuoteComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.sendQuoteModel.fromName).toBe('John Doe');
      expect(component.sendQuoteModel.fromAddress).toBe('john.doe@example.com');
    });
  });

  describe('ngOnDestroy', () => {
    it('should set alive flag to false', () => {
      component.alive = true;

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
    });

    it('should close contacts panel', () => {
      const closeContactsPanelSpy = jest.spyOn(stateServiceStub, 'closeContactsPanel');

      component.ngOnDestroy();

      expect(closeContactsPanelSpy).toHaveBeenCalledTimes(1);
    });
  });
});
