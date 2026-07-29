import { Component, input, output, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxScrollViewModule, DxTextBoxModule } from 'devextreme-angular';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import { MergeablePropertyItem } from './merge-properties-modal.model';

@Component({
  selector: 'mep-merge-properties-modal',
  templateUrl: './merge-properties-modal.component.html',
  styleUrls: ['./merge-properties-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass, TranslocoModule, DxScrollViewModule, DxTextBoxModule],
})
export class MergePropertiesModalComponent implements OnInit {
  readonly activeColumnsList = input<PropertyInfo[]>([]);

  readonly close = output<void>();
  readonly merge = output<{ mergedName: string; selectedProperties: MergeablePropertyItem[] }>();

  readonly mergeableProperties = signal<MergeablePropertyItem[]>([]);

  readonly mergedName = signal('');

  readonly selectedCount = computed(() => this.mergeableProperties().filter((p) => p.selected).length);
  readonly isMergedNameDisabled = computed(() => this.selectedCount() === 0);
  readonly isMergeButtonDisabled = computed(() => this.selectedCount() < 2 || this.mergedName().trim().length === 0);
  readonly showMergedNameError = computed(() => !this.isMergedNameDisabled() && this.mergedName().trim().length === 0);

  // Exclude default LiveCount properties
  private readonly excludedPropertyIds = ['itemDescription', 'itemType', 'origin', 'documentName'];

  ngOnInit(): void {
    this.buildMergeablePropertiesList();
  }

  private buildMergeablePropertiesList(): void {
    const filteredProperties = this.activeColumnsList().filter(
      (prop) => !this.excludedPropertyIds.includes(prop.id) && prop.propertyOrigin !== PropertyOrigin.Merged
    );

    this.mergeableProperties.set(
      filteredProperties.map((prop) => ({
        ...prop,
        selected: false,
        disabled: false,
      }))
    );
  }

  onPropertySelectionChange(property: MergeablePropertyItem): void {
    const isFirstSelection = this.selectedCount() === 0;

    this.mergeableProperties.update((props) =>
      props.map((p) => (p.id === property.id ? { ...p, selected: !p.selected } : p))
    );

    if (this.selectedCount() === 0) {
      this.resetSelection();
    } else if (isFirstSelection) {
      // Anchor merged name and type constraints to the first-selected property.
      // Deselecting back down to one property must not re-run this (already anchored).
      this.anchorToFirstSelection();
    }
  }

  /** Clears the merged name and re-enables every property. */
  private resetSelection(): void {
    this.mergedName.set('');
    this.mergeableProperties.update((props) => props.map((p) => ({ ...p, disabled: false })));
  }

  /** Seeds the merged name from the first selected property and disables type-incompatible ones. */
  private anchorToFirstSelection(): void {
    const first = this.mergeableProperties().find((p) => p.selected)!;
    const anchorLabel = this.getPropertyTypeLabel(first.type);

    this.mergedName.set(first.name);
    this.mergeableProperties.update((props) =>
      props.map((p) => (p.selected ? p : { ...p, disabled: this.getPropertyTypeLabel(p.type) !== anchorLabel }))
    );
  }

  getPropertyTypeLabel(type: PropertyType | undefined): string {
    switch (type) {
      case PropertyType.LengthMeasure:
        return 'length';
      case PropertyType.AreaMeasure:
        return 'area';
      case PropertyType.VolumeMeasure:
        return 'volume';
      case PropertyType.Count:
        return 'count';
      default:
        return 'descriptive';
    }
  }

  onCancel(): void {
    this.close.emit();
  }

  onMergedNameChange(value: string): void {
    this.mergedName.set(value);
  }

  onMerge(): void {
    const selectedProperties = this.mergeableProperties().filter((p) => p.selected);
    this.merge.emit({ mergedName: this.mergedName().trim(), selectedProperties });
  }
}
