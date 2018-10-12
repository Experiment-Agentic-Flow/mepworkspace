import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadComponent } from './file-upload.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { take, tap } from 'rxjs/operators';
import { HttpHeaders } from '@angular/common/http';

@Component({selector: 'dx-file-uploader', template: ''})
class DevExtremeFileUploaderStubComponent {
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Output() onUploaded = new EventEmitter<Event>();
}

describe('UploadComponent', () => {
  let component: FileUploadComponent;
  let fixture: ComponentFixture<FileUploadComponent>;
  let dxUploadStub: DevExtremeFileUploaderStubComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FileUploadComponent, DevExtremeFileUploaderStubComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadComponent);
    component = fixture.componentInstance;
    dxUploadStub = fixture.debugElement
      .queryAll(By.directive(DevExtremeFileUploaderStubComponent))
      .map(de => de.injector.get(DevExtremeFileUploaderStubComponent))[0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should bind the headers property to dx file uploader uploadHeaders', () => {
    let headers = {};
    component.headers = headers;
    fixture.detectChanges();

    expect(dxUploadStub.uploadHeaders).toBe(headers);
  });

  it('should bind the url property to dx file uploader uploadUrl', () => {
    component.url = "http://example.com/path";
    fixture.detectChanges();

    expect(dxUploadStub.uploadUrl).toBe("http://example.com/path");
  });

  it('should emit an uploaded event with the http response as event data ', () => { 
    let response = '{ "drawingId":"some id" }';

    component.uploaded.pipe(take(1)).subscribe(
      v => expect(v).toEqual({ drawingId: 'some id' }),
      e => fail(e));

    dxUploadStub.onUploaded.emit(<any>{ request: { response } });
  });
});
