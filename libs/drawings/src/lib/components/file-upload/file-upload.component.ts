import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'mep-file-upload',
  templateUrl: './file-upload.component.html'
})
export class FileUploadComponent {
  @Input() uploadUrl;
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();

  onUploaded(event: { request: XMLHttpRequest, file: File }) {
    let responseObj;
    try {
      responseObj = JSON.parse(event.request.response);
      console.log('response : ' + responseObj);
    }
    catch(e) {
      responseObj = e;
    }

    this.uploaded.emit({
      response: responseObj,
      file: event.file
    });
  }

  onUploadError(event: { request: XMLHttpRequest, file: File }) {
    this.uploadError.emit({
      response: event.request.response,
      httpStatus: event.request.status
    });
  }
}

export interface FileUploadedEvent<T> {
  response: T,
  file: File
}

export interface FileUploadErrorEvent {
  response: any,
  httpStatus: number
}
