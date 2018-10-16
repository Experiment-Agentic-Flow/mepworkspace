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

  onUploaded(event: { request: XMLHttpRequest, file: File }) {
    this.uploaded.emit({
      response: JSON.parse(event.request.response),
      file: event.file
    });
  }
}

export interface FileUploadedEvent<T> {
  response: T,
  file: File
}
