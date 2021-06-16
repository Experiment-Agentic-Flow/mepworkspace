import { Component, Output, EventEmitter, Input, ChangeDetectorRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HubConnectionState } from '@aspnet/signalr';
import _ from 'lodash';
import { AzureSignalRService } from 'libs/shared/drawings/data-access/src/lib/services/azure-signalr.service';
import { ConversionResult, Page } from 'libs/shared/drawings/data-access/src/lib/models/conversion-result';
import { UploadRequest } from 'libs/shared/drawings/data-access/src/lib/models/upload-request';
import { UploadRequestResponse } from 'libs/shared/drawings/data-access/src/lib/models/upload-request-response';
@Component({
  selector: 'mep-file-upload-serverless',
  templateUrl: './file-upload-serverless.component.html'
})
export class FileUploadServerlessComponent {
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();

  @Input() estimateId;
  @Input() conversionId;
  @Input() conversionResults: ConversionResult[] = [];
  @Output() requestUpload = new EventEmitter<UploadRequest>();
  @Output() queryUpload = new EventEmitter();

  _pendingConversions: UploadRequestResponse[];
  get pendingConversions(): UploadRequestResponse[] {
    return this._pendingConversions;
  }

  fileArray = [];
  selectedConvertType = 'PNG';
  filesToUpload: File[] = null;
  isHubConnectionInitialized = false;

  selectedConversionId: BehaviorSubject<string> = new BehaviorSubject<string>("");

  constructor(
    private azureSignalRService: AzureSignalRService,
    private changeDetectorRef: ChangeDetectorRef) { }

  @Input() set pendingConversions(value: UploadRequestResponse[]) {
    this._pendingConversions = value;

    if (!this._pendingConversions || this._pendingConversions.length === 0) {
      return;
    }

    if (!this.isHubConnectionInitialized) {
      this.azureSignalRService.initializeHubConnection().then(() => {
        this.isHubConnectionInitialized = true;
        this.setPendingConversions();
      });
    } else {
      this.setPendingConversions();
    }
  }

  private setPendingConversions() {
    this.selectedConversionId.next(this.pendingConversions[0].conversionId);

    if (!this.isHubConnectionInitialized) {
      return;
    }

    this._pendingConversions.forEach(uploadResponse => {
      if (!this.conversionResults) {
        this.conversionResults = [];
      }

      let conversionResult = this.conversionResults.find(x => x.conversionId === uploadResponse.conversionId);
      if (!conversionResult) {
        conversionResult = {
          conversionId: uploadResponse.metadata.conversionId,
          converted: false,
          drawingId: uploadResponse.metadata.drawingId,
          estimateId: uploadResponse.metadata.estimateId,
          expectedPageCount: -1,
          fileName: uploadResponse.metadata.fileName,
          id: uploadResponse.metadata.conversionId,
          modified: undefined,
          pageCount: 0,
          pages: [],
          started: undefined,
          storageName: uploadResponse.metadata.storageName,
          totalConversionSeconds: -1,
          userId: uploadResponse.metadata.userId
        };

        this.conversionResults.push(conversionResult);
      }

      let connectionId = this.azureSignalRService.connectTo(uploadResponse.conversionId);
      let connection = this.azureSignalRService.messagesReceived.get(connectionId);

      connection.subscribe(data => {
        let page: Page = _.mapKeys(data, (v, k) => _.camelCase(k));

        page.pageNumber = parseInt(data.PageNumber);
        page.expectedPages = parseInt(data.ExpectedPages);
        let conversionResult = this.conversionResults.find(x => x.conversionId === page.conversionId);

        if (!conversionResult && !conversionResult.pages) {
          return;
        }

        if (conversionResult?.pages?.findIndex(x => x.pageNumber === page.pageNumber) != -1) {
          return;
        }

        conversionResult.pages.push(page);
        conversionResult.pages = this.sortBy("pageNumber", conversionResult.pages);

        conversionResult.pageCount++;
        conversionResult.started = new Date(page.uploaded);
        if (page.expectedPages !== -1) {
          conversionResult.expectedPageCount = page.expectedPages;
        }

        if (conversionResult.pages.length === conversionResult.expectedPageCount) {
          this._pendingConversions.find(x => x.conversionId == conversionResult.conversionId).converted = true;
          conversionResult.converted = true;

          const lastModified = conversionResult.pages.map(x => x.modified).sort((m1, m2) => m1 < m2 ? 1 : -1)[0];
          conversionResult.modified = new Date(lastModified);

          conversionResult.totalConversionSeconds = (conversionResult.modified.getTime() - conversionResult.started.getTime()) / 1000;

          this.azureSignalRService.disconnectFrom(connectionId);
        }

        this.changeDetectorRef.detectChanges();
      });
    });
  }

  onConversionSelected(conversionId: string) {
    this.selectedConversionId.next(conversionId);
    this.changeDetectorRef.detectChanges();
  }

  requestNewUpload() {
    if (this.filesToUpload !== null && this.filesToUpload.length > 0 && !!this.estimateId && !!this.selectedConvertType) {
      var uploadRequest: UploadRequest = {
        files: this.filesToUpload,
        estimateId: this.estimateId,
        convertTo: this.selectedConvertType
      }
      this.requestUpload.emit(uploadRequest);
    }
  }

  queryUploadedDrawing(conversionId: string) {
    if (!!conversionId) {
      var queryUploadRequest = {
        conversionId: conversionId,
        estimateId: this.estimateId
      }
      this.queryUpload.emit(queryUploadRequest);
    }
  }

  handleFileInput(files: File[]) {
    this.filesToUpload = files;
  }

  sortBy(prop: string, pagesArray: Page[]) {
    return pagesArray.sort((a, b) => a[prop] > b[prop] ? 1 : a[prop] === b[prop] ? 0 : -1);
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
