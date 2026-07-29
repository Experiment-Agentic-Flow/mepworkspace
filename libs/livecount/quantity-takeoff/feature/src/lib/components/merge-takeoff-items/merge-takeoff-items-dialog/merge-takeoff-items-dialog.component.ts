import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { IMergedTakeoffItem } from '../../../models/merge-takeoff-items-dialog.model';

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
  private readonly translocoService = inject(TranslocoService);
  private readonly modelsApi = inject(ModelsApi);

  /** 3D models available for the current estimate, used to resolve a merge item's model name. */
  private readonly models = toSignal(this.modelsApi.models$, { initialValue: [] as Model3D[] });

  /** Only top-level selected takeoff items (no parentId) can be merge targets. */
  readonly mergeableItems = computed<IMergedTakeoffItem[]>(() =>
    this.quantityTakeoffManagerFacade
      .selectedRows()
      .filter((item) => !item.parentId)
      .map((item) => ({
        id: item.id,
        estimateId: item.estimateId,
        description: item.itemDescription,
        itemType: item.itemType,
        subtitle: this.resolveSubtitle(item),
        propertyOverrides: [],
        claimedElements: [],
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

  /**
   * A manually added item shows a "Custom item" subtitle. A 3D model item, or a consolidated
   * parent whose origin varies across models, shows the resolved model name via jobModelId.
   */
  private resolveSubtitle(item: QuantityTakeoffItem): string {
    if (item.origin === OriginType.manual) {
      return this.translocoService.translate('quantityTakeoffFeature.mergeTakeoff.customItem');
    }

    return this.models().find((model) => model.id === item.jobModelId)!.activeVersion.name;
  }
}
