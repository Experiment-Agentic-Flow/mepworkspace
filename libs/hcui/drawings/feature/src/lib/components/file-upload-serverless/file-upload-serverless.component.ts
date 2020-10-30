import { Component, Output, EventEmitter, Input } from '@angular/core';
import { interval } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-file-upload-serverless',
  templateUrl: './file-upload-serverless.component.html'
})
export class FileUploadServerlessComponent {
  @Input() uploadUrl;
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();
  @Output() uploadStarted = new EventEmitter<void>();
  @Output() uploadAborted = new EventEmitter<void>();
  @Output() uploadInvalidType = new EventEmitter<FileUploadInvalidEvent>();

  @Output() requestUpload = new EventEmitter();

  fileArray = [];
  selectedCloud = 'AWS';
  selectedConvertType = 'PNG';
  fileToUpload= null;

  requestNewUpload() {
    var awsUrl='https://1hirzrufwb.execute-api.us-west-2.amazonaws.com/dev/uploadrequest';
    var azureUrl='TBD';
    var newUploadRequest={
      url: this.selectedCloud ==='AWS' ? awsUrl : azureUrl,
      file: this.fileToUpload,
      estimateId: '073707c0-9320-4749-bc47-51a7b626f292',
      convertTo: this.selectedConvertType
    }
    this.requestUpload.emit(newUploadRequest);
  }
  
  handleFileInput(files: FileList) {
    this.fileToUpload = files.item(0);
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
