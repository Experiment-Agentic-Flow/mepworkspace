import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadServerlessComponent } from './file-upload-serverless.component';
import { Component, Input } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AzureSignalRService } from 'libs/shared/drawings/data-access/src/lib/services/azure-signalr.service';
import { Subject } from 'rxjs';
import { HubConnection } from '@aspnet/signalr';

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-file-uploader', template: '' })
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  @Input() labelText;
  @Input() selectButtonText;
}

describe('UploadServerlessComponent', () => {
  let subject: FileUploadServerlessComponent;
  let fixture: ComponentFixture<FileUploadServerlessComponent>;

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

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });
});
