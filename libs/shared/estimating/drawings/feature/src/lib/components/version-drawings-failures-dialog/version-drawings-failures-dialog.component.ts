import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DrawingVersioningResults } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-version-drawings-failures-dialog',
  imports: [TranslocoDirective, DxPopupModule],
  templateUrl: './version-drawings-failures-dialog.component.html',
  styleUrls: ['./version-drawings-failures-dialog.component.scss'],
})
export class VersionDrawingsFailuresDialogComponent {
  @Input() drawingVersioningResults: DrawingVersioningResults;
  @Input() isVisible = false;
  @Output() closeClicked = new EventEmitter<boolean>();
  @Output() retryClicked = new EventEmitter<boolean>();

  onCloseClicked(e) {
    this.closeClicked.emit(false);
  }

  onRetryClicked() {
    this.retryClicked.emit(false);
  }
}
