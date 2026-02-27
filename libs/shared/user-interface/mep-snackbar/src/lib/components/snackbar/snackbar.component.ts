import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SnackbarConfig } from '../../models/snackbar-config.model';

@Component({
  selector: 'mep-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrls: ['./snackbar.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnackbarComponent {
  readonly snackbarOk = output<void>();
  readonly snackbarCancel = output<void>();
  readonly snackbarClose = output<void>();

  readonly config = input.required<SnackbarConfig>();

  onCancelClicked() {
    this.config().onCancel?.();
    this.snackbarCancel.emit();
  }

  onOkClicked() {
    this.config().onOk?.();
    this.snackbarOk.emit();
  }

  onCloseClicked() {
    this.snackbarClose.emit();
  }
}
