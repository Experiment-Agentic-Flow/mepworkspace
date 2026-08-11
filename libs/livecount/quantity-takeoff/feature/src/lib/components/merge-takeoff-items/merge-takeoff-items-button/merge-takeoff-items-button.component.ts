import { ChangeDetectionStrategy, Component, Input, output, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { IMergeTakeoffItemsPayload } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MergeTakeoffItemsDialogComponent } from '../merge-takeoff-items-dialog/merge-takeoff-items-dialog.component';

@Component({
  selector: 'mep-merge-takeoff-items-button',
  templateUrl: './merge-takeoff-items-button.component.html',
  styleUrls: ['./merge-takeoff-items-button.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, DxPopupModule, MergeTakeoffItemsDialogComponent],
})
export class MergeTakeoffItemsButtonComponent {
  @Input() isDisabled: boolean = true;
  readonly mergeItems = output<IMergeTakeoffItemsPayload>();
  readonly showPopup = signal(false);

  openDialog(): void {
    this.showPopup.set(true);
  }

  closeDialog(): void {
    this.showPopup.set(false);
  }

  onMergeItems(payload: IMergeTakeoffItemsPayload): void {
    this.mergeItems.emit(payload);
  }
}
