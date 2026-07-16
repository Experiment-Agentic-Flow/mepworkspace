import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FeatureSnackbarConfig } from '../../models/feature-snackbar-config.model';

@Component({
  selector: 'mep-feature-snackbar',
  templateUrl: './feature-snackbar.component.html',
  styleUrls: ['./feature-snackbar.component.scss'],
  standalone: false,
})
export class FeatureSnackbarComponent {
  @Output() snackbarOk = new EventEmitter<any>();
  @Output() snackbarCancel = new EventEmitter<any>();

  @Input() isOkBtnDisabled = false;
  @Input() isCancelBtnDisabled = false;
  @Input() config: FeatureSnackbarConfig;

  constructor() {}

  onCancelClicked() {
    this.snackbarCancel.emit();
  }

  onOkClicked() {
    this.snackbarOk.emit();
  }
}
