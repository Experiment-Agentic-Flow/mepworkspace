import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { ManagePropertyRowComponent } from '@hcworkspace/livecount/quantity-takeoff/ui';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

/**
 * "Merging data conflict" dialog shown when the source properties selected for a merge overlap
 * (i.e. more than one has a value) on at least one Takeoff Element. Lets the user drag-reorder the
 * source properties to set the priority used to resolve the conflict, then confirm or cancel the
 * whole merge attempt.
 */
@Component({
  selector: 'mep-merge-properties-conflict-modal',
  templateUrl: './merge-properties-conflict-modal.component.html',
  styleUrls: ['./merge-properties-conflict-modal.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, ManagePropertyRowComponent],
})
export class MergePropertiesConflictModalComponent {
  readonly sourceProperties = input<PropertyInfo[]>([]);

  readonly cancel = output<void>();
  readonly confirmMerge = output<PropertyInfo[]>();

  /** Cloned, reorderable copy of `sourceProperties` — never mutates the parent-owned array. */
  readonly orderedProperties = signal<PropertyInfo[]>([]);

  constructor() {
    effect(() => {
      this.orderedProperties.set([...this.sourceProperties()]);
    });
  }

  onReordered(reordered: PropertyInfo[]): void {
    this.orderedProperties.set([...reordered]);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onConfirmMerge(): void {
    this.confirmMerge.emit(this.orderedProperties());
  }
}
