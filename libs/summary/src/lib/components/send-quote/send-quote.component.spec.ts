import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SendQuoteComponent } from './send-quote.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { FormsModule, NgForm, NG_ASYNC_VALIDATORS, AbstractControl, FormBuilder } from '@angular/forms';
import { Directive, forwardRef, Input, ElementRef, Component, Inject } from '@angular/core';
import { TranslocoModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { SummaryFacade } from '../../+state/summary.facade';
import { StateService } from '../../application-services/state.service';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[uniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorStubDirective),
      multi: true
    }
  ]
})
class UniqueQuoteNameValidatorStubDirective {
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') originalName;
  validate = (control: AbstractControl) => control.value === 'NON-UNIQUE-SUBJECT' ? of({ uniqueName: true }) : of(null);
}

@Directive({ selector: '[featureToggle]' })
class FeatureToggleStubDirective {
  @Input() featureToggle;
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
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  const summaryFacadeStub = <any>{
    loadContacts() { }
  }

  @Component({ selector: 'mep-contact-select', template: '' })
  class ContactSelectStubComponent {
    @Input() contacts$;
  }

  const stateServiceStub = <any>{
    get contacts$() { return of([]) },
    isFeatureContacts$: of(false)
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        SendQuoteComponent,
        UniqueQuoteNameValidatorStubDirective,
        ContactSelectStubComponent,
        FeatureToggleStubDirective
      ],
      imports: [
        FormsModule,
        TranslocoModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    const sendQuoteModel = {
      subject: "Vendor Quote",
      //estimatorName: "",
      fromName: "",
      fromAddress: "",
      //numItems: 69,
      vendors: [
        {
          vendorName: "",
          vendorEmail: ""
        }
      ],
      //documentType: "excel",
      textContent: "",
      htmlContent: "",
      estimateName: "",
      tenantName: "",
      summaryView: null,
      attachments: [],
      id: "",
      estimateId: "",
      dueDate: null,
      estimate: null,
      drawings: []
    };

    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    const contactSelectViewChild = jasmine.createSpyObj('ContactSelectComponent', ['clearSelectedContacts']);
    component.contactSelectComponent = contactSelectViewChild;
    component.sendQuoteModel = sendQuoteModel;
    component.isTranslationNeeded = true;

    const fb = new FormBuilder();
    const formGroup = fb.group({
      'send-quote-title': {
        valid: true
      }
    });
    component.submitQuoteForm = <NgForm>{
      form: formGroup
    };

    jasmine.getEnv().allowRespy(true);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancelSendQuote should emit to close the send quote panel', () => {
    spyOn(component.closeSendQuotePanel, "emit");
    component.cancelSendQuote();
    expect(component.closeSendQuotePanel.emit).toHaveBeenCalledWith("close");
  });

  it('cancelSendQuote should set isTranslationNeeded to true', () => {
    // to stop any unintended effects of closeSendQuotePanel
    spyOn(component.closeSendQuotePanel, "emit");
    component.isTranslationNeeded = false;
    component.cancelSendQuote();
    expect(component.isTranslationNeeded).toBe(true);
  });

  describe('sendQuote', () => {
    it('should emit the send quote model', () => {
      spyOn(component.sendQuotePanel, "emit");
      component.sendQuote();
      expect(component.sendQuotePanel.emit).toHaveBeenCalledWith(component.sendQuoteModel);
    });

    it('should set isTranslationNeeded to true', () => {
      // to stop any actual email from being sent
      spyOn(component.sendQuotePanel, "emit");
      component.isTranslationNeeded = false;
      component.sendQuote();
      expect(component.isTranslationNeeded).toBe(true);
    });

    it('should call clearSelectedContacts method from contactSelectComponent ViewChild', () => {
      const contactSelectViewChielSpy = spyOn(component.contactSelectComponent, 'clearSelectedContacts');
      component.sendQuote();
      expect(contactSelectViewChielSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('nameChanged should set isTranslationNeeded to false', () => {
    component.sender = { name: "test", email: null };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.nameChanged(null);
    expect(component.isTranslationNeeded).toBe(false);
  });

  it('nameChanged should set sender.name to a new value if fromName is truthy', () => {
    component.sender = { name: "test", email: null };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromName = "name";
    component.nameChanged(null);
    expect(component.sender.name).toBe("name");
  });

  it('nameChanged should not set sender.name to a new value if fromName is non-truthy', () => {
    component.sender = { name: "test", email: null };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromName = null;
    component.nameChanged(null);
    expect(component.sender.name).toBe("test");
  });

  it('nameChanged should update htmlContent if it contains sender name and fromName is truthy', () => {
    component.sender = { name: "lorem", email: null };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromName = "name";
    component.nameChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe("name ipsum");
  });

  it('nameChanged should not update htmlContent if it contains sender name and fromName is non-truthy', () => {
    component.sender = { name: "lorem", email: null };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromName = null;
    component.nameChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe("lorem ipsum");
  });

  it('emailChanged should set isTranslationNeeded to false', () => {
    component.sender = { name: null, email: "test" };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.emailChanged(null);
    expect(component.isTranslationNeeded).toBe(false);
  });

  it('emailChanged should set sender.email to a new value if fromAddress is truthy', () => {
    component.sender = { name: null, email: "test" };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromAddress = "email";
    component.emailChanged(null);
    expect(component.sender.email).toBe("email");
  });

  it('emailChanged should not set sender.email to a new value if fromAddress is non-truthy', () => {
    component.sender = { name: null, email: "test" };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromAddress = null;
    component.emailChanged(null);
    expect(component.sender.email).toBe("test");
  });

  it('emailChanged should update htmlContent if it contains sender email and fromAddress is truthy', () => {
    component.sender = { name: null, email: "lorem" };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromAddress = "email";
    component.emailChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe("email ipsum");
  });

  it('emailChanged should not update htmlContent if it contains sender email and fromAddress is non-truthy', () => {
    component.sender = { name: null, email: "lorem" };
    component.sendQuoteModel.htmlContent = "lorem ipsum";
    component.sendQuoteModel.fromAddress = null;
    component.emailChanged(null);
    expect(component.sendQuoteModel.htmlContent).toBe("lorem ipsum");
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


  it('onSelectedContactsChange should set vendors in send quote model',() => {
    const contacts = [
      { id: '1', firstName: 'Alan', lastName: 'Harper', email: 'alan.harper@trimble.com', company: 'Trimble' },
      { id: '2', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@gmail.com', company: '' },
      { id: '3', firstName: '', lastName: '', email: 'mike.ralph@gmail.com', company: 'Trimble' },
      { id: '4', firstName: '', lastName: '', email: 'mike.ralph@gmail.com', company: '' },
      { id: '5', firstName: '', lastName: '', email: '  mike.ralph@gmail.com  ', company: '' }
    ];
    const vendors = [
      { vendorName: 'Alan Harper (Trimble)', vendorEmail: 'alan.harper@trimble.com' },
      { vendorName: 'Mike Ralph', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: '(Trimble)', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'mike.ralph@gmail.com', vendorEmail: 'mike.ralph@gmail.com' },
      { vendorName: 'mike.ralph@gmail.com', vendorEmail: 'mike.ralph@gmail.com' }
    ]

    component.onSelectedContactsChange(contacts);

    expect(component.sendQuoteModel.vendors).toEqual(vendors);
  });

  it('should navigate to contact popup auxiliary route when creating new contact on the fly', () => {
    const router = TestBed.inject(Router);
    spyOn(router,'navigate');

    component.onCreateNewContact({});

    expect(router.navigate).toHaveBeenCalledWith([{ outlets: { 'create-contact-popup': ['contact'] } }]);
  });

  it('replaceAll should replace lowercase values with uppercase values', () => {
    let source = "The quick brown fox jumped over the lazy dog";
    let search = "fox"
    let replace = "SHEEP";
    let result = component.replaceAll(source, search, replace);
    expect(result).toContain("SHEEP");
  });

  it('replaceAll should replace uppercase values with lowercase values', () => {
    let source = "The quick brown FOX jumped over the lazy dog";
    let search = "fox"
    let replace = "sheep";
    let result = component.replaceAll(source, search, replace);
    expect(result).toContain("sheep");
  });

  it('replaceAll should replace all instances of a search string', () => {
    let source = "The quick brown fox jumped over the lazy dog";
    let search = "the"
    let replace = "split";
    let result = component.replaceAll(source, search, replace);
    expect(result.split("split").length).toBe(3);
  });

  it('replaceAll should replace all instances of a search string with regex operators', () => {
    let source = "The! quick+ brown#/@\ ?*fox [jumped ]over, the! \tlazy \r\ndog";
    let search = "the!"
    let replace = "split";
    let result = component.replaceAll(source, search, replace);
    expect(result.split("split").length).toBe(3);
  });

  describe('textAreaKeyUp', () => {
    it('textAreaKeyUp should focus the textArea on enter press', () => {
      let keyEvent = new KeyboardEvent("keyup", { key: "Enter" });
      let textArea = document.createElement('textarea');
      document.getElementById = jasmine.createSpy().and.returnValue(textArea);
      const focusSpy = spyOn(document.getElementById("send-quote-message"), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should not focus the textArea on backspace press', () => {
      let keyEvent = new KeyboardEvent("keyup", { key: "Backspace" });
      let textArea = document.createElement('textarea');
      document.getElementById = jasmine.createSpy().and.returnValue(textArea);
      const focusSpy = spyOn(document.getElementById("send-quote-message"), 'focus');

      component.textAreaKeyUp(keyEvent);
      expect(focusSpy).not.toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is true', () => {
      component.isQuoteMessageInvalid = true;
      let keyEvent = new KeyboardEvent("keyup", { key: "Backspace" });
      const functionSpy = spyOn(component, "isTextAreaEmpty");

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).toHaveBeenCalled();
    });

    it('textAreaKeyUp should call isTextAreaEmpty if isQuoteMessageInvalid is false', () => {
      component.isQuoteMessageInvalid = false;
      let keyEvent = new KeyboardEvent("keyup", { key: "Backspace" });
      const functionSpy = spyOn(component, "isTextAreaEmpty");

      component.textAreaKeyUp(keyEvent);
      expect(functionSpy).not.toHaveBeenCalled();
    });
  });

  it('addVendor should add a new empty vendor to the list of vendors', () => {
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.addVendor();
    expect(component.sendQuoteModel.vendors.length).toEqual(2);
  });

  it('deleteVendor should delete the correct index', () => {
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.addVendor();
    component.addVendor();
    expect(component.sendQuoteModel.vendors.length).toEqual(3);
    component.sendQuoteModel.vendors[0].vendorName = "first";
    component.sendQuoteModel.vendors[1].vendorName = "second";
    component.sendQuoteModel.vendors[2].vendorName = "third";

    component.deleteVendor(1);

    expect(component.sendQuoteModel.vendors.length).toEqual(2);
    expect(component.sendQuoteModel.vendors[1].vendorName).toEqual("third");
  });

  it('deleteVendor should not error if given a bad index', () => {
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.deleteVendor(100);
    component.deleteVendor(-2);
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

  it('sendEditSubject should change editingSubject to false if it is not empty', () => {
    component.editingSubject = true;
    component.sendQuoteModel.subject = "Test Subject";
    component.endEditSubject();
    expect(component.editingSubject).toEqual(false);
  });

  it('sendEditSubject should NOT change editingSubject to false if it is empty', () => {
    component.editingSubject = true;

    let titleDiv = document.createElement("div");
    let inputElement = document.createElement("input");
    titleDiv.appendChild(inputElement);
    let titleRef = new ElementRef(titleDiv);

    component.titleEdit = titleRef;

    component.submitQuoteForm.form.controls['send-quote-title'].setErrors({ 'required': true });

    component.endEditSubject();
    expect(component.editingSubject).toEqual(true);
  });

  it('submitForm should block submission with false if form is not valid', () => {
    const testForm = <NgForm>{
      valid: false,
      value: {}
    };

    component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);

    let result = component.submitForm(testForm);
    expect(result).toBeFalsy();
  });

  it('submitForm should allow submission with true if form is valid', () => {
    const testForm = <NgForm>{
      valid: true,
      value: {}
    };

    component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);
    component.totalFileSizeMB = 0;

    let result = component.submitForm(testForm);
    expect(result).toBeTruthy();
  });

  it('submitForm should block submission with false if isTextAreaEmpty returns true', () => {
    const testForm = <NgForm>{
      valid: false,
      value: {}
    };

    component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(true);

    let result = component.submitForm(testForm);
    expect(result).toBeFalsy();
  });

  it('submitForm should allow submission with false if isTextAreaEmpty returns false', () => {
    const testForm = <NgForm>{
      valid: true,
      value: {}
    };

    component.isTextAreaEmpty = jasmine.createSpy().and.returnValue(false);

    let result = component.submitForm(testForm);
    expect(result).toBeTruthy();
  });
  describe('isTextAreaEmpty', () => {
    it('isTextAreaEmpty should return true if the text area is empty', () => {
      let textArea = document.createElement("textarea");
      let textAreaSpy = spyOn(document, "getElementById").and.returnValue(textArea);
      let result = component.isTextAreaEmpty();
      expect(textAreaSpy).toHaveBeenCalledWith("send-quote-message");
      expect(result).toBe(true);
    });

    it('isTextAreaEmpty should return false if the text area is not empty', () => {
      let textArea = document.createElement("textarea");
      let textAreaSpy = spyOn(document, "getElementById").and.returnValue(textArea);
      textArea.value = "text";
      let result = component.isTextAreaEmpty();
      expect(textAreaSpy).toHaveBeenCalledWith("send-quote-message");
      expect(result).toBe(false);
    });
  });

  it('indexTracker should return the index (first argument)', () => {
    var test1 = component.indexTracker(4, 'avnzvne');
    expect(test1).toEqual(4);

    var test2 = component.indexTracker(0, {});
    expect(test2).toEqual(0);

    var test3 = component.indexTracker(42, 'vmygcmcyk');
    expect(test3).toEqual(42);
  });

  it('uploadedFilesChange should call processFileForModel for each file', () => {
    let mockEvent = {
      srcElement: {
        files: [{}, {}, {}]
      }
    };

    let mockEl = {
      nativeElement: {
        value: null
      }
    }

    component.additionalAttachmentUpload = mockEl;

    spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.processFileForModel).toHaveBeenCalledTimes(3);
  });

  it('uploadedFilesChange should null the additionalAttachmentUpload element\'s value so change event fires on reupload of same file', () => {
    let mockEvent = {
      srcElement: {
        files: [{}, {}, {}]
      }
    };

    let mockEl = {
      nativeElement: {
        value: "RANDOM VALUEEEE"
      }
    }

    component.additionalAttachmentUpload = mockEl;

    spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.additionalAttachmentUpload.nativeElement.value).toBeNull();
  });

  it('processFileForModel should call convertToBase64 for each *new* file', async () => {
    let mockFile1 = new File([], "mockFile1");
    let mockFile2 = new File([], "mockFile2");
    let mockFile3 = new File([], "mockFile3");

    spyOn(component, 'convertToBase64String').and.returnValue(Promise.resolve("TestStringData"));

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
    let mockFile1 = new File([], "mockFile1");
    let mockFile2 = new File([], "mockFile2");
    let mockFile3 = new File([], "mockFile3");

    spyOn(component, 'convertToBase64String').and.returnValue(Promise.resolve("TestStringData"));

    await component.processFileForModel(mockFile1);

    expect(component.convertToBase64String).toHaveBeenCalled();
    expect(component.sendQuoteModel.attachments.length).toEqual(1);

    component.deleteAttachment(0);

    expect(component.sendQuoteModel.attachments.length).toEqual(0);

    await component.processFileForModel(mockFile2);
    await component.processFileForModel(mockFile3);

    expect(component.sendQuoteModel.attachments.length).toEqual(2);

    component.deleteAttachment(0);
    expect(component.sendQuoteModel.attachments[0]).toEqual({ fileName: "mockFile3", fileData: "TestStringData" });
  });

  it('checkFileSizeLimit should return value called', () => {
    var testFile = new File([], 'test.txt');
    spyOn(component, 'convertToMB').and.callThrough();

    var toTest = component.checkFileSizeLimit(testFile);

    expect(toTest).toEqual(0);
  });

  it('convertToMB should convert a number representing bytes to MB ((bytes/1024)/1024)', () => {
    var oneMB = 1 * 1024 * 1024;
    var testOneMB = component.convertToMB(oneMB);
    expect(testOneMB).toEqual(1);

    var testTwo = 42.4242 * 1024 * 1024;
    var testTwoVal = component.convertToMB(testTwo);
    expect(testTwoVal).toEqual(42.4242);

    var testThree = .002 * 1024 * 1024;
    var testThreeVal = component.convertToMB(testThree);
    expect(testThreeVal).toEqual(.002);

    var testFour = 234.567 * 1024 * 1024;
    var testFourVal = component.convertToMB(testFour);
    expect(testFourVal).toEqual(234.567);
  });

  it('updateTotalFileSize should add up size of all attached files and call convertToMB with that number, update totalFileSizeMB', () => {
    var testFile1 = new File([], 'test1.txt');
    Object.defineProperty(testFile1, 'size', { value: .42 * 1024 * 1024, writable: false }); // Manually set size to .42 MB ('read only' property) so we can know what to expect

    var testFile2 = new File([], 'test2.txt');
    Object.defineProperty(testFile2, 'size', { value: 2 * 1024 * 1024, writable: false }); // Manually set size to 2 MB so we can know what to expect

    component.attachedFiles = [];
    component.attachedFiles.push(testFile1);
    component.attachedFiles.push(testFile2);


    spyOn(component, 'convertToMB').and.callThrough();
    var testVal = component.updateTotalFileSize();

    expect(component.convertToMB).toHaveBeenCalledWith(2.42 * 1024 * 1024);
    expect(testVal).toEqual(2.42 * 1024 * 1024);
    expect(component.totalFileSizeMB).toEqual(2.42);
  });

  it('allFilesUnderLimit should return true if all files are under 10MB in size, false otherwise', () => {
    // Empty test case
    component.attachedFiles = [];
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size < 10MB, should still be true
    var testFile1 = new File([], 'test1.txt');
    Object.defineProperty(testFile1, 'size', { value: 9.99 * 1024 * 1024, writable: false }); // Manually set size to 9.99 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile1);
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size == 10MB, should still be true
    var testFile2 = new File([], 'test2.txt');
    Object.defineProperty(testFile2, 'size', { value: 10 * 1024 * 1024, writable: false }); // Manually set size to 10.01 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile2);
    expect(component.allFilesUnderLimit()).toBeTruthy();

    // Size > 10MB, should be false
    var testFile3 = new File([], 'test3.txt');
    Object.defineProperty(testFile3, 'size', { value: 10.01 * 1024 * 1024, writable: false }); // Manually set size to 10.01 ('read only' property) so we can know what to expect
    component.attachedFiles.push(testFile3);
    expect(component.allFilesUnderLimit()).toBeFalsy();

    // Empty test case reset
    component.attachedFiles = [];
    expect(component.allFilesUnderLimit()).toBeTruthy();
  });

  it("should load contacts if contacts feature flag is present", () => {
    const summaryStateService = TestBed.inject(StateService);
    summaryStateService.isFeatureContacts$ = of(true);
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summarySpy = spyOn<any>(summaryFacade, 'loadContacts');

    fixture.detectChanges();

    expect(summarySpy).toHaveBeenCalledTimes(1);
  });

  it("should not load contacts if contacts feature flag is not present", () => {
    const summaryStateService = TestBed.inject(StateService);
    summaryStateService.isFeatureContacts$ = of(false);
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summarySpy = spyOn<any>(summaryFacade, 'loadContacts');

    fixture.detectChanges();

    expect(summarySpy).toHaveBeenCalledTimes(0);
  });
});
