import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadServerlessComponent } from './file-upload-serverless.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { take } from 'rxjs/operators';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AzureSignalRService } from 'libs/shared/drawings/data-access/src/lib/services/azure-signalr.service';
import { Subject } from 'rxjs';
import { HubConnection } from '@aspnet/signalr';

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-file-uploader', template: '' })
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  @Input() labelText;
  @Input() selectButtonText;

  // tslint:disable-next-line:no-output-on-prefix
  @Output() onUploadStarted = new EventEmitter<Event>();
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onUploaded = new EventEmitter<Event>();
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onUploadError = new EventEmitter<Event>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onUploadAborted = new EventEmitter<Event>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onUploadInvalidType = new EventEmitter<Event>();
}

describe('UploadComponent', () => {
  let subject: FileUploadServerlessComponent;
  let fixture: ComponentFixture<FileUploadServerlessComponent>;
  let dxUploadStub: DevExtremeFileUploaderStubComponent;

  const azureSignalRService = {
    getHubConnection: () => new Promise<HubConnection>(() => { }),
    hubConnection: {},
    pages: new Subject<string>(),
    pagesDone: new Subject<string>(),
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [FileUploadServerlessComponent, DevExtremeFileUploaderStubComponent],
      providers: [
        { provide: AzureSignalRService, useFactory: () => azureSignalRService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadServerlessComponent);
    subject = fixture.componentInstance;

    dxUploadStub = fixture.debugElement
      .queryAll(By.directive(DevExtremeFileUploaderStubComponent))
      .map(de => de.injector.get(DevExtremeFileUploaderStubComponent))[0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should bind the headers property to dx file uploader uploadHeaders', () => {
    const headers = {};
    subject.httpHeaders = headers;
    fixture.detectChanges();

    expect(dxUploadStub.uploadHeaders).toBe(headers);
  });

  it('should bind the uploadUrl property to dx file uploader uploadUrl', () => {
    subject.uploadUrl = 'http://example.com/path';
    fixture.detectChanges();

    expect(dxUploadStub.uploadUrl).toBe('http://example.com/path');
  });

  it('should set the max upload file limit', () => {
    expect(dxUploadStub.maxFileSize).toEqual('524288000');
  });

  it('should restrict file uploads to pdf', () => {
    expect(dxUploadStub.allowedFileExtensions).toEqual(['.pdf']);
  });

  describe('onUploaded', () => {
    it('should hide the correct uploaded file from the succesfully uploaded files list after 1 second', done => {
      const uploadStartedEventArgs = { file: { id: undefined } };

      // Upload started should set an id on the file object so we can uniquely identify the upload once it finishes.
      subject.onUploadStarted(uploadStartedEventArgs);
      expect(uploadStartedEventArgs.file.id).toBeTruthy();

      // Create two upload file args, one that is in progress and one that is completed
      const uploadInProgressFile = {
        value: { id: 'file-id-to-keep' },
        $file: [{ parentNode: { hidden: false } }]
      };

      const uploadCompletedFile = {
        value: { id: uploadStartedEventArgs.file.id },
        $file: [{ parentNode: { hidden: false } }]
      };

      const uploadedEventArgs = {
        file: { id: uploadStartedEventArgs.file.id },
        component: {
          _files: [uploadCompletedFile, uploadInProgressFile]
        }
      };

      // Call the upload completed event with the upload file args which contains both completed and in progress files
      subject.onUploaded(<any>uploadedEventArgs);

      // Check the correct file was identified and marked as hidden after the set duration (1 second) has elapsed
      setTimeout(() => {
        expect(uploadCompletedFile.$file[0].parentNode.hidden).toBeTruthy();
        expect(uploadInProgressFile.$file[0].parentNode.hidden).toBeFalsy();
        done();
      }, 1000);
    });

    it('should reset the component after all files uploaded', () => {
      const uploadCompletedFile1 = {
        value: { id: 'upload complete file 1' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true
      };

      const uploadCompletedFile2 = {
        value: { id: 'upload complete file 2' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true
      };

      const uploadedEventArgs = {
        file: { id: 'upload complete file 1' },
        component: {
          _files: [uploadCompletedFile1, uploadCompletedFile2],
          reset: jasmine.createSpy('reset')
        }
      };

      subject.onUploaded(<any>uploadedEventArgs);

      expect(uploadedEventArgs.component.reset).toHaveBeenCalled();
    });

    it('should not reset the component files uploading in progress', () => {
      const uploadCompletedFile = {
        value: { id: 'upload complete file 1' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true
      };

      const uploadInprogressFile = {
        value: { id: 'upload complete file 2' },
        $file: [{ parentNode: { hidden: false } }]
      };

      const uploadedEventArgs = {
        file: { id: 'upload complete file 1' },
        component: {
          _files: [uploadCompletedFile, uploadInprogressFile],
          reset: jasmine.createSpy('reset')
        }
      };

      subject.onUploaded(<any>uploadedEventArgs);

      expect(uploadedEventArgs.component.reset).not.toHaveBeenCalled();
    });
  });

  describe('file uploader events', () => {
    it('should emit an uploaded event with object containing response data', () => {
      const response = '{ "convertId" : "convert Id" }';
      const subscribeCheck = [];

      subject.uploaded.pipe(take(1)).subscribe(v => {
        subscribeCheck.push('subscribe');
        expect(v).toEqual(jasmine.objectContaining({ response: { convertId: 'convert Id' } }));
      });

      dxUploadStub.onUploaded.emit(<any>{
        component: { _files: [], reset: jasmine.createSpy('reset') },
        request: { response }
      });
      expect(subscribeCheck).toEqual(['subscribe']);
    });

    it('should emit an uploaded event with object containing file name', () => {
      const file = { name: 'filename.pdf' };
      const subscribeCheck = [];

      subject.uploaded.pipe(take(1)).subscribe(v => {
        subscribeCheck.push('subscribe');
        expect(v.file.name).toEqual('filename.pdf');
      });

      dxUploadStub.onUploaded.emit(<any>{
        component: { _files: [], reset: jasmine.createSpy('reset') },
        file: file,
        request: { response: '{}' }
      });

      expect(subscribeCheck).toEqual(['subscribe']);
    });

    it('should emit an uploaded error event with object containing response and http status', () => {
      const subscribeCheck = [];

      subject.uploadError.pipe(take(1)).subscribe(v => {
        subscribeCheck.push('subscribe');
        expect(v).toEqual(jasmine.objectContaining({ response: 'error', httpStatus: 500 }));
      });

      dxUploadStub.onUploadError.emit(<any>{ request: { response: 'error', status: 500 } });
      expect(subscribeCheck).toEqual(['subscribe']);
    });

    it('should emit an uploaded started event when upload is started', () => {
      const subscribeCheck = [];

      subject.uploadStarted.pipe(take(1)).subscribe(v => subscribeCheck.push('subscribe'));
      dxUploadStub.onUploadStarted.emit(<any>{ file: {} });
      expect(subscribeCheck).toEqual(['subscribe']);
    });

    it('should emit an uploaded aborted event when upload is aborted', () => {
      const subscribeCheck = [];

      subject.uploadAborted.pipe(take(1)).subscribe(v => subscribeCheck.push('subscribe'));
      dxUploadStub.onUploadAborted.emit();
      expect(subscribeCheck).toEqual(['subscribe']);
    });

    it('should emit an uploaded invalid type event when upload has invalid type', () => {
      const event = { value: [{ name: 'filename.png' }], component: { option: (arg0: string) => ['.pdf'] } };
      const invalidSpy = spyOn(subject.uploadInvalidType, 'emit');

      subject.onValueChanged(event);

      expect(invalidSpy).toHaveBeenCalledWith({ fileType: '.png' });
    });

    it('should NOT emit an uploaded invalid type event when upload has valid type', () => {
      const event = { value: [{ name: 'filename.pdf' }], component: { option: (arg0: string) => ['.pdf'] } };
      const invalidSpy = spyOn(subject.uploadInvalidType, 'emit');

      subject.onValueChanged(event);

      expect(invalidSpy).not.toHaveBeenCalled();
    });
  });
});
