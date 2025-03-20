import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-file-replacement-popup-actions',
  templateUrl: './file-replacement-popup-actions.component.html',
  styleUrl: './file-replacement-popup-actions.component.scss',
  standalone: false
})
export class FileReplacementPopupActionsComponent {
  @Output() replace = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  cancelAction() {
    this.cancel.emit();
  }

  replaceAction() {
    this.replace.emit();
  }
}
