import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SendQuoteComponent } from './send-quote.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { FormsModule, NgForm, NG_ASYNC_VALIDATORS, AbstractControl, FormBuilder } from '@angular/forms';
import { Directive, forwardRef, Input } from '@angular/core';
import { By } from '@angular/platform-browser';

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
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SendQuoteComponent, UniqueQuoteNameValidatorStubDirective ],
      imports: [ FormsModule, TranslocoTestingModule ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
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
        { vendorName: "",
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
      dueDate: null
    };

    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    component.sendQuoteModel = sendQuoteModel;

    const fb = new FormBuilder();
    const formGroup = fb.group({
      'send-quote-title': {
        valid: true
      }
    });
    component.submitQuoteForm = <NgForm>{
      form: formGroup
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancelSendQuote should emit to close the send quote panel', () => {
    spyOn(component.closeSendQuotePanel, "emit");
    component.cancelSendQuote();
    expect(component.closeSendQuotePanel.emit).toHaveBeenCalledWith("close");
  });

  it('sendQuote should emit the send quote model', () => {
    spyOn(component.sendQuotePanel, "emit");
    component.sendQuote();
    expect(component.sendQuotePanel.emit).toHaveBeenCalledWith(component.sendQuoteModel);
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
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.startEditSubject();

    expect(translationSpy).toHaveBeenCalled();
  });

  it('nameChanged should call translateTemplate', () => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.nameChanged(null);
    
    expect(translationSpy).toHaveBeenCalled();
  });

  it('emailChanged should call translateTemplate', () => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.emailChanged(null);
    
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
    const fb2 = new FormBuilder();
    const formGroup2 = fb2.group({
      'send-quote-title': {
        valid: false
      }
    });

    component.submitQuoteForm.form.controls['send-quote-title'].setErrors({'required': true});

    component.endEditSubject();
    expect(component.editingSubject).toEqual(true);
  });

  it('submitForm should block submission with false if form is not valid', () => {
    const testForm = <NgForm>{
      valid: false,
      value: {}
    };

    let result = component.submitForm(testForm);
    expect(result).toBeFalsy();
  });

  it('submitForm should allow submission with true if form is valid', () => {
    const testForm = <NgForm>{
      valid: true,
      value: {}
    };

    let result = component.submitForm(testForm);
    expect(result).toBeTruthy();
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
        files: [ {}, {}, {} ]
      }
    }

    spyOn(component, 'processFileForModel');
    component.uploadedFilesChange(mockEvent);

    expect(component.processFileForModel).toHaveBeenCalledTimes(3);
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
    expect(component.sendQuoteModel.attachments[0]).toEqual({fileName: "mockFile3", fileData: "TestStringData" });
  });
});
