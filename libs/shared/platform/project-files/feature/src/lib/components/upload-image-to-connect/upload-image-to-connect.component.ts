import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'mep-upload-image-to-connect',
  templateUrl: './upload-image-to-connect.component.html',
  styleUrls: ['./upload-image-to-connect.component.scss'],
})
export class UploadImageToConnectComponent implements OnChanges {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  @Input({ required: true }) isOpenFilesBrowser = false;
  @Output() onCloseFilesBrowser = new EventEmitter();

  private readonly acceptedFilesExtensions: string[] = ['.png', '.jpg', '.jpeg'];
  readonly acceptedFilesExtensionsSting = this.acceptedFilesExtensions.join(',');

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.isOpenFilesBrowser?.currentValue) {
      this.fileInput?.nativeElement?.click();
    }
  }

  onOpenFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const imageFile = input.files?.[0];

    if (imageFile) {
      const fileExtension = imageFile.name.split('.').pop().toLowerCase();

      if (this.acceptedFilesExtensions.includes('.' + fileExtension)) {
      } else {
        alert('This file type is not accepted.');
      }
    }

    this.onCloseFilesBrowser.emit();
  }

  onCancel() {
    this.onCloseFilesBrowser.emit();
  }
}
