import { Component, Output, EventEmitter, Input, ChangeDetectorRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { interval, BehaviorSubject } from 'rxjs';
import { take, ignoreElements } from 'rxjs/operators';
import { AzureSignalRService } from 'libs/hcui/drawings/data-access/src/lib/services/azure-signalr.service';
import { HubConnection } from '@aspnet/signalr';
import { UploadRequest } from 'libs/hcui/drawings/data-access/src/lib/models/upload-request';
import { Page, ConversionResult } from 'libs/hcui/drawings/data-access/src/lib/models/conversion-result';
import { UploadRequestResponse } from 'libs/hcui/drawings/data-access/src/lib/models/upload-request-response';
import _ from 'lodash';
@Component({
  selector: 'mep-file-upload-serverless',
  templateUrl: './file-upload-serverless.component.html'
})
export class FileUploadServerlessComponent implements OnInit {
  @Input() uploadUrl;
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();
  @Output() uploadStarted = new EventEmitter<void>();
  @Output() uploadAborted = new EventEmitter<void>();
  @Output() uploadInvalidType = new EventEmitter<FileUploadInvalidEvent>();

  @Input() estimateId;
  @Input() conversionId;
  @Input() conversionResults: ConversionResult[] = [];
  @Output() requestUpload = new EventEmitter<UploadRequest>();
  @Output() queryUpload = new EventEmitter();

  _pendingConversions: UploadRequestResponse[];
  get pendingConversions(): UploadRequestResponse[] {
    return this._pendingConversions;
  }

  pages: BehaviorSubject<Page[]> = new BehaviorSubject<Page[]>([]);
  pagesDoneMessage: BehaviorSubject<string> = new BehaviorSubject<string>("");

  fileArray = [];
  selectedCloud = 'AWS';
  selectedConvertType = 'PNG';
  filesToUpload = null;

  awsUrl = 'https://dev-conversionserverless.trimbleplatform.ninja/';
  azureUrl = 'https://mepapimanagement.azure-api.net/conversionserverless/';
  azureUrlLocal = 'http://localhost:7071/api/';
  hubConnection: HubConnection;
  selectedConversionId: BehaviorSubject<string> = new BehaviorSubject<string>("");

  constructor(
    private azureSignalRService: AzureSignalRService,
    private changeDetectorRef: ChangeDetectorRef) { }

  async ngOnInit() {
    this.hubConnection = await this.azureSignalRService.getHubConnection();
  }

  @Input() set pendingConversions(value: UploadRequestResponse[]) {
    this._pendingConversions = value;

    if (!this._pendingConversions || this._pendingConversions.length === 0) {
      return;
    }

    this.selectedConversionId.next(this.pendingConversions[0].conversionId);

    if (this.selectedCloud === 'AWS' || !this.hubConnection) {
      return;
    }

    this._pendingConversions.forEach(uploadResponse => {
      if (!this.conversionResults) {
        this.conversionResults = [];
      }

      let conversionResult = this.conversionResults.find(x => x.conversionId === uploadResponse.conversionId);
      if (!conversionResult) {
        conversionResult = new ConversionResult(uploadResponse.conversionId);
        this.conversionResults.push(conversionResult);
      }

      // set handlers
      this.hubConnection.on(uploadResponse.conversionId, (data) => {
        let page: Page = _.mapKeys(data, (v, k) => _.camelCase(k));
        console.log(`Received page for conversion id ${uploadResponse.conversionId}: ${page.pageNumber}`);

        let conversionResult = this.conversionResults.find(x => x.conversionId === page.conversionId);
        if (conversionResult.pages.findIndex(x => x.conversionId === page.conversionId) != -1) {
          return;
        }

        conversionResult.pages.push(page);
        conversionResult.pages = this.sortBy("pageNumber", conversionResult.pages);

        this.conversionResults.push(conversionResult);
        this.changeDetectorRef.detectChanges();
      });

      this.hubConnection.on(`${uploadResponse.conversionId}-done`, (data) => {
        let conversionResult: ConversionResult = _.mapKeys(data, (v, k) => _.camelCase(k));
        let pages: Page[] = [];
        conversionResult.pages.forEach(page => {
          pages.push(_.mapKeys(page, (v, k) => _.camelCase(k)));
        });

        conversionResult.pages = this.sortBy("pageNumber", pages);

        this.pendingConversions.find(x => x.conversionId === conversionResult.conversionId).converted = conversionResult.converted;

        const index = this.conversionResults.findIndex((c) => c.conversionId === conversionResult.conversionId);
        if (index === -1) {
          this.conversionResults.push(conversionResult);
        } else {
          this.conversionResults[index] = conversionResult;
        }

        // remove handlers
        this.hubConnection.off(`${conversionResult.conversionId}-done`);
        this.hubConnection.off(`${conversionResult.conversionId}`);

        this.changeDetectorRef.detectChanges();

      });

      this.changeDetectorRef.detectChanges();
    });
  }

  onConversionSelected(conversionId: string) {
    this.selectedConversionId.next(conversionId);
    this.changeDetectorRef.detectChanges();
  }

  requestNewUpload() {
    var uploadRequest: UploadRequest = {
      cloudUrl: this.selectedCloud === 'AWS' ? this.awsUrl + 'upload' : this.azureUrl + 'UploadRequest',
      files: this.filesToUpload,
      estimateId: this.estimateId,
      convertTo: this.selectedConvertType
    }
    this.requestUpload.emit(uploadRequest);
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
    this.filesToUpload = files;
  }

  sortBy(prop: string, pagesArray: Page[]) {
    return pagesArray.sort((a, b) => a[prop] > b[prop] ? 1 : a[prop] === b[prop] ? 0 : -1);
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
