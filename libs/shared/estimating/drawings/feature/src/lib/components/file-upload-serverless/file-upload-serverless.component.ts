import { Component, Output, EventEmitter, Input, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import mapKeys from 'lodash/mapKeys';
import camelCase from 'lodash/camelCase';
import {
  ConversionResult,
  Page,
  UploadRequest,
  UploadRequestResponse,
} from '@hcworkspace/shared/estimating/drawings/model';
import { AzureSignalRService } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-file-upload-serverless',
  templateUrl: './file-upload-serverless.component.html',
})
export class FileUploadServerlessComponent implements OnDestroy {
  fileArray = [];
  selectedConvertType = 'PNG';
  filesToUpload: File[] = null;
  isHubConnectionInitialized = false;

  selectedConversionId: BehaviorSubject<string> = new BehaviorSubject<string>('');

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

  constructor(private azureSignalRService: AzureSignalRService, private changeDetectorRef: ChangeDetectorRef) {}

  ngOnDestroy(): void {
    this._pendingConversions?.forEach((x) => {
      this.azureSignalRService.disconnectFrom(x.conversionId);
    });
  }

  private setPendingConversions() {
    this.selectedConversionId.next(this.pendingConversions[0].conversionId);

    this._pendingConversions.forEach((uploadResponse) => {
      if (!this.conversionResults) {
        this.conversionResults = [];
      }

      let conversionResult = this.conversionResults.find((x) => x.conversionId === uploadResponse.conversionId);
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
          userId: uploadResponse.metadata.userId,
        };

        this.conversionResults.push(conversionResult);
      }

      const connectionId = this.azureSignalRService.connectTo(uploadResponse.conversionId);
      const connection = this.azureSignalRService.messagesReceived.get(connectionId);

      connection.subscribe((data) => {
        const page: Page = mapKeys(data, (v, k) => camelCase(k));

        page.pageNumber = Number(data.PageNumber);
        page.expectedPages = Number(data.ExpectedPages);
        const conversionResult = this.conversionResults.find((x) => x.conversionId === page.conversionId);

        if (conversionResult?.pages.findIndex((x) => x.pageNumber === page.pageNumber) !== -1) {
          return;
        }

        if (page.expectedPages === -1) {
          conversionResult.converted = false;
          this._pendingConversions.find((x) => x.conversionId === conversionResult.conversionId).converted = false;

          return;
        }

        conversionResult.pages.push(page);
        conversionResult.pages = this.sortBy('pageNumber', conversionResult.pages);

        conversionResult.pageCount++;
        conversionResult.started = new Date(page.uploaded);
        if (page.expectedPages !== -1) {
          conversionResult.expectedPageCount = page.expectedPages;
        }

        if (conversionResult.pages.length === conversionResult.expectedPageCount) {
          const failedConversions = conversionResult.pages.find((x) => x.converted === false);
          const converted = !failedConversions;
          this._pendingConversions.find((x) => x.conversionId === conversionResult.conversionId).converted = converted;
          conversionResult.converted = converted;

          const lastModified = conversionResult.pages.map((x) => x.modified).sort((m1, m2) => (m1 < m2 ? 1 : -1))[0];
          conversionResult.modified = new Date(lastModified);

          conversionResult.totalConversionSeconds =
            (conversionResult.modified.getTime() - conversionResult.started.getTime()) / 1000;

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
    if (
      this.filesToUpload !== null &&
      this.filesToUpload.length > 0 &&
      !!this.estimateId &&
      !!this.selectedConvertType
    ) {
      const uploadRequest: UploadRequest = {
        files: this.filesToUpload,
        estimateId: this.estimateId,
        convertTo: this.selectedConvertType,
      };
      this.requestUpload.emit(uploadRequest);
    }
  }

  queryUploadedDrawing(conversionId: string) {
    if (!!conversionId) {
      const queryUploadRequest = {
        conversionId: conversionId,
        estimateId: this.estimateId,
      };
      this.queryUpload.emit(queryUploadRequest);
    }
  }

  handleFileInput(files: File[]) {
    this.filesToUpload = files;
  }

  sortBy(prop: string, pagesArray: Page[]) {
    return pagesArray.sort((a, b) => (a[prop] > b[prop] ? 1 : -1));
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
