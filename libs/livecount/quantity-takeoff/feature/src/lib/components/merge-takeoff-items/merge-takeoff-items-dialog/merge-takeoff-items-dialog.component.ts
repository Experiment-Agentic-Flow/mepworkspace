import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  getItemTypesByIndustry,
  IMergeTakeoffItemsPayload,
  IMergeTargetOption,
  ItemType,
  OriginType,
  OTHER_ITEM_TYPE,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

/** Which target option the user has selected in the "Merge into" section. */
type MergeMode = 'existing' | 'new';

@Component({
  selector: 'mep-merge-takeoff-items-dialog',
  templateUrl: './merge-takeoff-items-dialog.component.html',
  styleUrls: ['./merge-takeoff-items-dialog.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, DxSelectBoxModule, DxTemplateModule],
})
export class MergeTakeoffItemsDialogComponent {
  readonly close = output<void>();
  readonly mergeItems = output<IMergeTakeoffItemsPayload>();

  private readonly quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly modelsApi = inject(ModelsApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly estimatesApi = inject(EstimatesApi);

  private readonly models = toSignal(this.modelsApi.models$, { initialValue: [] as Model3D[] });

  /**
   * Combined id→name lookup for the estimate's models and active drawings, mirroring the grid's
   * "Source File" column resolution. Built from the public `ModelsApi`/`DrawingsApi` surfaces.
   */
  private readonly documentNames = computed<{ id: string; name: string }[]>(() => [
    ...this.drawingsApi.allActiveDrawings().map((drawing) => ({ id: drawing.id, name: drawing.name })),
    ...this.models().map((model) => ({ id: model.id, name: model.activeVersion.name })),
  ]);

  /** Only top-level selected takeoff items (no parentId) can be merge targets or merge sources. */
  private readonly sourceParents = computed<QuantityTakeoffItem[]>(() =>
    this.quantityTakeoffManagerFacade.selectedRows().filter((item) => !item.parentId)
  );

  /** Dropdown-display options for the "existing item" target selector. */
  readonly mergeableItems = computed<IMergeTargetOption[]>(() =>
    this.sourceParents()
      .map((item) => ({
        id: item.id,
        description: item.itemDescription,
        subtitle: this.resolveSubtitle(item),
      }))
      .sort((a, b) => a.description.localeCompare(b.description))
  );

  /** Item types available for the "New item" Type dropdown, flattened per the job's selected industry, "Other" first. */
  readonly newItemTypeOptions = computed<ItemType[]>(() => {
    const industry = this.estimatesApi.selectedEstimateIndustry();

    return getItemTypesByIndustry(industry, true).map((itemType) => ({
      id: itemType,
      name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${itemType}`),
    }));
  });

  /** Whether the user is merging into an "existing" item or creating a "new" one. Defaults to "existing". */
  readonly mergeMode = signal<MergeMode>('existing');

  readonly selectedItemId = signal<string | null>(null);
  readonly newItemDescription = signal<string>('');
  readonly newItemType = signal<string>(OTHER_ITEM_TYPE.id);

  /** Merge is enabled once the active mode's target is resolvable: an existing item is selected, or a new item description is entered. */
  readonly canMerge = computed<boolean>(() =>
    this.mergeMode() === 'existing' ? !!this.selectedItemId() : !!this.newItemDescription().trim()
  );

  onItemSelected(event: ValueChangedEvent): void {
    this.selectedItemId.set(event.value ?? null);
  }

  onNewItemTypeSelected(event: ValueChangedEvent): void {
    this.newItemType.set(event.value ?? OTHER_ITEM_TYPE.id);
  }

  onCancel(): void {
    this.close.emit();
  }

  onMerge(): void {
    const payload: IMergeTakeoffItemsPayload =
      this.mergeMode() === 'existing'
        ? this.resolveExistingTarget()
        : { description: this.newItemDescription().trim(), itemType: this.newItemType() };

    this.mergeItems.emit(payload);
    this.close.emit();
  }

  /** Resolves the merge payload from the selected existing source parent's description and item type. */
  private resolveExistingTarget(): IMergeTakeoffItemsPayload {
    const target = this.sourceParents().find((item) => item.id === this.selectedItemId())!;

    return { description: target.itemDescription, itemType: target.itemType };
  }

  /**
   * Resolves the dropdown subtitle from the item's consolidated source, mirroring the grid's
   * "Source File" column: 'Varies' for mixed sources, the resolved model/drawing name for a
   * single source, or "Custom item" when no source can be determined (e.g. manual items with no
   * linked annotations). Falls back to jobModelId for any non-consolidated row.
   */
  private resolveSubtitle(item: QuantityTakeoffItem): string {
    const sourceId = item.sourceFileId ?? item.jobModelId ?? '';

    if (sourceId === OriginType.varies) {
      return this.translocoService.translate('quantityTakeoffFeature.varies');
    }

    const documentName = this.documentNames().find((doc) => doc.id === sourceId)?.name;

    return documentName ?? this.translocoService.translate('quantityTakeoffFeature.mergeTakeoff.customItem');
  }
}
