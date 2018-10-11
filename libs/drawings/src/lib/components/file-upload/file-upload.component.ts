import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'mep-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent {
  @Input() url;
  @Input() headers: { [name: string]: string };
  @Output() uploaded = new EventEmitter<any>();

  onUploaded(event: { request: XMLHttpRequest }) {
    this.uploaded.emit(JSON.parse(event.request.response));
  }
}
