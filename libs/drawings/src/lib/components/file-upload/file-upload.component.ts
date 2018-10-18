import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'mep-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent {
  @Input() url;
  @Input() headers: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();

  onUploaded(event: { request: XMLHttpRequest, file: File }) {
    this.uploaded.emit({
      response: JSON.parse(event.request.response),
      file: event.file
    });
  }

  onUploadError(event: { request: XMLHttpRequest, file: File }) {
    this.uploadError.emit({
      response: event.request.response,
      status: event.request.response.status
    });
  }
}

export interface FileUploadedEvent<T> {
  response: T,
  file: File
}

export interface FileUploadErrorEvent {
  response: any,
  status: number
}
