import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SnackbarConfig } from '../../models/snackbar-config.model';

@Component({
  selector: 'mep-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrls: ['./snackbar.component.scss'],
  standalone: false
})
export class SnackbarComponent {


  @Output() snackbarOk = new EventEmitter<any>();
  @Output() snackbarCancel = new EventEmitter<any>();
  @Output() snackbarClose = new EventEmitter<any>();

  @Input() isOkBtnDisabled = false;
  @Input() isCancelBtnDisabled = false;
  @Input() config: SnackbarConfig;

  constructor() { }

  onCancelClicked() {
    this.snackbarCancel.emit();
  }

  onOkClicked() {
    this.snackbarOk.emit();
  }

  onCloseClicked() {
    this.snackbarClose.emit();
  }
}
