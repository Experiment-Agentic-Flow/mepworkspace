import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadComponent } from './file-upload.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { take, tap } from 'rxjs/operators';
import { HttpHeaders } from '@angular/common/http';

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-file-uploader', template: '' })
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onUploaded = new EventEmitter<Event>();
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onUploadError = new EventEmitter<Event>();
}

describe('UploadComponent', () => {
  let subject: FileUploadComponent;
  let fixture: ComponentFixture<FileUploadComponent>;
  let dxUploadStub: DevExtremeFileUploaderStubComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [FileUploadComponent, DevExtremeFileUploaderStubComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadComponent);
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
    subject.uploadUrl = "http://example.com/path";
    fixture.detectChanges();

    expect(dxUploadStub.uploadUrl).toBe("http://example.com/path");
  });

  it('should set the max upload file limit', () => {
    
    fixture.detectChanges();

    expect(dxUploadStub.maxFileSize).toEqual('524288000');
  });

  it('should restrict file uploads to pdf', () => {
    
    fixture.detectChanges();

    expect(dxUploadStub.allowedFileExtensions).toEqual(['.pdf']);
  });

  describe('uploaded event', () => {

    it('should emit an uploaded event with object containing response data', () => {
      const response = '{ "convertId" : "convert Id" }';

      subject.uploaded.pipe(take(1)).subscribe(
        v => expect(v).toEqual(jasmine.objectContaining({ response: { convertId: 'convert Id' } })),
        e => fail(e));

      dxUploadStub.onUploaded.emit(<any>{ request: { response } });
    });

    it('should emit an uploaded event with object containing file name', () => {
      const file = { name: 'filename.pdf' };

      subject.uploaded.pipe(take(1)).subscribe(
        v => expect(v.file.name).toEqual('filename.pdf'),
        e => fail(e));

      dxUploadStub.onUploaded.emit(<any>{ file, request: { response: '{}' } });
    });

    it('should emit an uploaded error event with object containing response and http status', () => {
      const response = '{"error"}';

      subject.uploadError.pipe(take(1)).subscribe(
        v => expect(v).toEqual(jasmine.objectContaining({ response: "error", httpStatus: 500 })),
        e => fail(e));

      dxUploadStub.onUploadError.emit(<any>{ request: { response: "error", status: 500 } });
    });
  });
});
