import { Component, Output, EventEmitter, Input } from '@angular/core';
import { interval } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'mep-file-upload',
  templateUrl: './file-upload.component.html'
})
export class FileUploadComponent {
  @Input() uploadUrl;
  @Input() httpHeaders: { [name: string]: string };
  @Output() uploaded = new EventEmitter<FileUploadedEvent<any>>();
  @Output() uploadError = new EventEmitter<FileUploadErrorEvent>();

  onUploadStarted(event: any) {
    event.file['id'] = new Date().getTime();
  }

  onUploaded(event: { component: { _files: any[], _options: any }, request: XMLHttpRequest, file: File }) {
    let responseObj;
    try {
      responseObj = JSON.parse(event.request.response);
    }
    catch(e) {
      responseObj = e;
    }

    this.uploaded.emit({
      response: responseObj,
      file: event.file
    });

    setTimeout(() => {
      const fileNode = event.component._files.find(file => file.value.id === event.file['id']);
      
      if(fileNode && fileNode.$file.length === 1){
        fileNode.$file[0].parentNode.hidden = true;
      }
    }, 1000);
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
