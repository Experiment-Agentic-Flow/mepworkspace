import { Component, Output, EventEmitter, Input, ChangeDetectorRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { interval, BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { AzureSignalRService } from 'libs/hcui/drawings/data-access/src/lib/services/azure-signalr.service';
import { HubConnection } from '@aspnet/signalr';
import { UploadRequest } from 'libs/hcui/drawings/data-access/src/lib/models/upload-request';
import { Page } from 'libs/hcui/drawings/data-access/src/lib/models/conversion-result';

@Component({
  selector: 'mep-file-upload-serverless',
  templateUrl: './file-upload-serverless.component.html'
})
export class FileUploadServerlessComponent implements OnInit, OnChanges {
  @Input() uploadUrl;
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();
  @Output() uploadStarted = new EventEmitter<void>();
  @Output() uploadAborted = new EventEmitter<void>();
  @Output() uploadInvalidType = new EventEmitter<FileUploadInvalidEvent>();

  @Input() estimateId;
  @Input() conversionId;
  @Input() pendingConversions;
  @Input() conversionResults;
  @Output() requestUpload = new EventEmitter<UploadRequest>();
  @Output() queryUpload = new EventEmitter();

  pages: BehaviorSubject<Page[]> = new BehaviorSubject<Page[]>([]);
  pagesDoneMessage: BehaviorSubject<string> = new BehaviorSubject<string>("");


  // <<<<<<< HEAD
  //   fileArray = [];
  //   selectedCloud = 'AWS';
  //   selectedConvertType = 'PNG';
  //   fileToUpload = null;

  //   awsUrl = 'https://dev-conversionserverless.trimbleplatform.ninja/';
  //   azureUrl = 'https://mepapimanagement.azure-api.net/conversionserverless/';
  //   azureUrlLocal = 'http://localhost:7071/api/';
  hubConnection: HubConnection;


  constructor(
    private azureSignalRService: AzureSignalRService,
    private changeDetectorRef: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['conversionId'] && this.conversionId !== null && this.conversionId !== "") {
      if (!this.hubConnection) {
        return;
      }

      this.hubConnection.on(this.conversionId, (data) => {
        var jsonString = JSON.stringify(data);
        console.log(`Received page for conversion id ${this.conversionId}: ${jsonString}`);

        var recordPage: Page = JSON.parse(jsonString);

        var allPages = this.pages.getValue().concat([recordPage]);
        this.pages.next(allPages);

        this.sortBy("PageNumber");
      });

      this.hubConnection.on(`${this.conversionId}-done`, (data) => {
        console.log(`Received all converted pages for conversion id ${this.conversionId}: ${data}`);
        this.pagesDoneMessage.next(data);
        this.changeDetectorRef.detectChanges();

        this.hubConnection.off(`${this.conversionId}-done`);
        this.hubConnection.off(`${this.conversionId}`);
      })
    }
  }

  async ngOnInit() {
    this.hubConnection = await this.azureSignalRService.getHubConnection();
  }

  //   requestNewUpload() {

  //     var newUploadRequest = {
  //       url: this.selectedCloud === 'AWS' ? this.awsUrl + 'upload' : this.azureUrl + 'UploadRequest',
  //       file: this.fileToUpload,
  //       estimateId: this.estimateId,
  //       convertTo: this.selectedConvertType
  //     }

  //     this.pagesDoneMessage.next("Wait for it...");

  //     this.changeDetectorRef.detectChanges();
  //     this.requestUpload.emit(newUploadRequest);
  // =======

  fileArray = [];
  selectedCloud = 'AWS';
  selectedConvertType = 'PNG';
  filesToUpload = null;

  awsUrl = 'https://dev-conversionserverless.trimbleplatform.ninja/';
  // azureUrl = 'https://conversionserverless.azurewebsites.net/api/';
  azureUrl = 'http://localhost:7071/api/';

  requestNewUpload() {
    var uploadRequest: UploadRequest = {
      cloudUrl: this.selectedCloud === 'AWS' ? this.awsUrl + 'upload' : this.azureUrl + 'UploadRequest',
      files: this.filesToUpload,
      estimateId: this.estimateId,
      convertTo: this.selectedConvertType
    }
    this.requestUpload.emit(uploadRequest);

    this.pagesDoneMessage.next("Wait for it...");

    this.changeDetectorRef.detectChanges();
  }

  queryUploadedDrawing(conversionId: string) {
    var queryUploadRequest = {
      url: this.selectedCloud === 'AWS' ? this.awsUrl + 'conversionrecords' : this.azureUrl + 'GetConversionRecords',
      conversionId: conversionId,
      estimateId: this.estimateId
    }
    this.queryUpload.emit(queryUploadRequest);
  }

  handleFileInput(files: FileList) {
    this.filesToUpload = files; // ??
  }

  sortBy(prop: string) {
    var sorted = this.pages.getValue().sort((a, b) => a[prop] > b[prop] ? 1 : a[prop] === b[prop] ? 0 : -1);
    this.pages.next(sorted);

    return this.conversionResults.Pages.sort((a, b) => a[prop] > b[prop] ? 1 : a[prop] === b[prop] ? 0 : -1);
  }





  onUploadStarted(event: any) {
    event.file['id'] = Math.random();
    this.uploadStarted.emit();
  }

  onUploadAborted(event: any) {
    this.uploadAborted.emit();
  }

  onUploaded(event: {
    component: { _files: any[]; _options: any; reset: () => void };
    request: XMLHttpRequest;
    file: File;
  }) {
    let responseObj;
    try {
      responseObj = JSON.parse(event.request.response);
    } catch (e) {
      responseObj = e;
    }

    this.uploaded.emit({
      response: responseObj,
      file: event.file
    });

    //this reset the uploader controller state to new once uploded complete
    //https://supportcenter.devexpress.com/ticket/details/t705317/fileuploader-cannot-upload-the-same-file-twice
    if (event.component._files.every(file => file._isLoaded)) {
      event.component.reset();
    }

    interval(1000)
      .pipe(take(1))
      .subscribe(() => {
        if (event.component) {
          const fileNode = event.component._files.find(file => file.value.id === event.file['id']);

          if (fileNode && fileNode.$file.length === 1) {
            fileNode.$file[0].parentNode.hidden = true;
          }
        }
      });
  }

  onUploadError(event: { request: XMLHttpRequest; file: File }) {
    this.uploadError.emit({
      response: event.request.response,
      httpStatus: event.request.status
    });
  }

  onValueChanged(event) {
    event.value.forEach(file => {
      if (this.fileArray.indexOf(file.name) !== -1) {
        return;
      }
      this.fileArray.push(file.name);
      const extension = file.name.substr(file.name.lastIndexOf('.'), file.name.length);
      const allowedExtensions = event.component.option('allowedFileExtensions');

      if (!allowedExtensions.includes(extension)) {
        this.uploadInvalidType.emit({
          fileType: extension
        });
      }
    });
  }
}

export interface FileUploadedEvent<T> {
  response: T;
  file: File;
}

export interface FileUploadErrorEvent {
  response: any;
  httpStatus: number;
}

export interface FileUploadInvalidEvent {
  fileType: string;
}
