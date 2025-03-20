import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-file-uploader',
  templateUrl: './drawing-file-uploader.component.html',
  styleUrls: ['./drawing-file-uploader.component.scss'],
  standalone: false
})
export class DrawingFileUploaderComponent {
  @Output() fileUploaded = new EventEmitter<File>();
  isDropZoneActive = false;

  uploadDrawings = async (file: File) => {
    this.fileUploaded.emit(file);
  };

  onDropZoneEnter(e) {
    if (e.dropZoneElement.id === 'dropzone-external') {
      this.isDropZoneActive = true;
    }
  }

  onDropZoneLeave(e) {
    if (e.dropZoneElement.id === 'dropzone-external') {
      this.isDropZoneActive = false;
    }
  }
}
