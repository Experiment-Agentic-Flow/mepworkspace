import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TakeoffItemGridColumnDefinition } from '../../takeoff-item-grid/configuration/takeoff-item-grid-column-definition';
import { StateService } from '../../../application-services/state.service';
import { MergeableTakeoffItem } from './merge-takeoff-items-dialog.model';

@Component({
  selector: 'mep-merge-takeoff-items-dialog',
  templateUrl: './merge-takeoff-items-dialog.component.html',
  styleUrls: ['./merge-takeoff-items-dialog.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, ReactiveFormsModule, DxSelectBoxModule, DxTemplateModule],
})
export class MergeTakeoffItemsDialogComponent {
  readonly close = output<void>();

  private readonly quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);
  private readonly takeoffItemGridColumnDefinition = inject(TakeoffItemGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);
  private readonly stateService = inject(StateService);

  /** Only top-level selected takeoff items (no parentId) can be merge targets. */
  readonly mergeableItems = computed<MergeableTakeoffItem[]>(() =>
    this.quantityTakeoffManagerFacade
      .selectedRows()
      .filter((row) => !row.parentId)
      .map((row) => ({
        id: row.id,
        description: row.itemDescription,
        subtitle: this.resolveSubtitle(row),
      }))
      .sort((a, b) => a.description.localeCompare(b.description))
  );

  readonly selectedItemId = new FormControl<string | null>(null, Validators.required);

  onItemSelected(event: ValueChangedEvent): void {
    this.selectedItemId.setValue(event.value ?? null);
  }

  onCancel(): void {
    this.close.emit();
  }

  onMerge(): void {
    // Merge functionality will be implemented in a separate story; for now this behaves the same as Cancel.
    this.close.emit();
  }

  private resolveSubtitle(row: QuantityTakeoffItem): string {
    if (row.origin === OriginType.manual) {
      return this.translocoService.translate('quantityTakeoffFeature.mergeTakeoff.customItem');
    }

    // Resolve the generated/consolidated model name directly via jobModelId, rather than
    // falling back to the shared grid column's "Varies" text for multi-model parent rows.
    if (row.jobModelId) {
      const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
      const modelName = documentNames.find((document) => document.id === row.jobModelId)?.name;
      if (modelName) {
        return modelName;
      }
    }

    const documentNameColumn = this.takeoffItemGridColumnDefinition.documentName;
    const { calculateDisplayValue } = documentNameColumn;
    return typeof calculateDisplayValue === 'function' ? calculateDisplayValue.call(documentNameColumn, row) : '';
  }
}
