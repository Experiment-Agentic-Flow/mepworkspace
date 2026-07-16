import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-merge-takeoff-items-dialog',
  templateUrl: './merge-takeoff-items-dialog.component.html',
  styleUrls: ['./merge-takeoff-items-dialog.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule],
})
export class MergeTakeoffItemsDialogComponent {
  readonly close = output<void>();

  onCancel(): void {
    this.close.emit();
  }
}
