import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-update-model-version-dialog',
  templateUrl: './update-model-version-dialog.component.html',
  styleUrls: ['./update-model-version-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DxPopupModule, TranslocoModule],
})
export class UpdateModelVersionDialogComponent {
  @Input() model!: Model3D;
  @Output() update = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
  @Output() change = new EventEmitter<void>();

  onUpdate(): void {
    this.update.emit();
  }

  onClose(): void {
    this.close.emit();
  }

  onChange(): void {
    this.change.emit();
  }
}
