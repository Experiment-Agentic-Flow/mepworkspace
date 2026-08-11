import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-file-replacement-popup-actions',
  templateUrl: './file-replacement-popup-actions.component.html',
  styleUrl: './file-replacement-popup-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FileReplacementPopupActionsComponent {
  @Output() replace = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Input() isDownloadingSingleFile: boolean;

  cancelAction() {
    this.cancel.emit();
  }

  replaceAction() {
    this.replace.emit();
  }
}
