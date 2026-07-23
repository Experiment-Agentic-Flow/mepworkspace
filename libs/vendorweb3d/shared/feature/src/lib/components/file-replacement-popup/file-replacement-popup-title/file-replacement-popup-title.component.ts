import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-file-replacement-popup-title',
  templateUrl: './file-replacement-popup-title.component.html',
  styleUrl: './file-replacement-popup-title.component.scss',
  standalone: false,
})
export class FileReplacementPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();
  @Input() isDownloadingSingleFile: boolean;

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
