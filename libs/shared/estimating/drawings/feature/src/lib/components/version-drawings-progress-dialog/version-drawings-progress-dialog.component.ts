import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-version-drawings-progress-dialog',
  imports: [DxPopupModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './version-drawings-progress-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./version-drawings-progress-dialog.component.scss'],
})
export class VersionDrawingsProgressDialogComponent {
  @Input() isVisible = false;
  @Input() progressText = '';
  @Input() disableCancelButton = false;
  @Output() cancelClicked = new EventEmitter<boolean>();

  onCancelClicked() {
    this.cancelClicked.emit(false);
  }
}
