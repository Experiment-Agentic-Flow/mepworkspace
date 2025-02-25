import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-version-drawings-progress-dialog',
  templateUrl: './version-drawings-progress-dialog.component.html',
  styleUrls: ['./version-drawings-progress-dialog.component.scss'],
  standalone: false
})
export class VersionDrawingsProgressDialogComponent {
  @Input() isVisible = false;
  @Input() progressText = '';
  @Input() disableCancelButton = false;
  @Output() cancelClicked = new EventEmitter<boolean>();

  constructor() {}

  onCancelClicked() {
    this.cancelClicked.emit(false);
  }
}
