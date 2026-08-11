import { Component, input, output, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxScrollViewModule, DxTextBoxModule, DxTooltipModule } from 'devextreme-angular';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import { MergeablePropertyItem } from './merge-properties-modal.model';

@Component({
  selector: 'mep-merge-properties-modal',
  templateUrl: './merge-properties-modal.component.html',
  styleUrls: ['./merge-properties-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass, TranslocoModule, DxScrollViewModule, DxTextBoxModule, DxTooltipModule],
})
export class MergePropertiesModalComponent implements OnInit {
  readonly activeColumnsList = input<PropertyInfo[]>([]);

  readonly close = output<void>();
  readonly merge = output<{ mergedName: string; selectedProperties: PropertyInfo[] }>();

  readonly mergeableProperties = signal<MergeablePropertyItem[]>([]);

  readonly mergedName = signal('');

  // Single source of truth for which properties are selected and in what order, so merges preserve selection order.
  // Every item's selected/disabled signal in mergeableProperties() is computed against this.
  private readonly selectedProperties = signal<MergeablePropertyItem[]>([]);

  readonly selectedCount = computed(() => this.selectedProperties().length);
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

    this.selectedProperties.set([]);
    this.mergedName.set('');

    this.mergeableProperties.set(
      filteredProperties.map((prop) => ({
        ...prop,
        selected: computed(() => this.selectedProperties().some((p) => p.id === prop.id)),
        disabled: computed(() => {
          const anchor = this.selectedProperties()[0];
          return !!anchor && this.getPropertyTypeLabel(anchor.type) !== this.getPropertyTypeLabel(prop.type);
        }),
      }))
    );
  }

  onPropertySelectionChange(property: MergeablePropertyItem): void {
    const wasEmpty = this.selectedProperties().length === 0;
    const isSelected = this.selectedProperties().some((p) => p.id === property.id);

    this.selectedProperties.update((props) =>
      isSelected ? props.filter((p) => p.id !== property.id) : [...props, property]
    );

    if (this.selectedProperties().length === 0) {
      this.mergedName.set('');
    } else if (wasEmpty) {
      // Anchor merged name to the first-selected property; stays anchored even if it's later deselected.
      this.mergedName.set(this.selectedProperties()[0].name);
    }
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

  isCustomProperty(property: PropertyInfo): boolean {
    return property.propertyOrigin === PropertyOrigin.Custom;
  }

  onCancel(): void {
    this.close.emit();
  }

  onMergedNameChange(value: string): void {
    this.mergedName.set(value);
  }

  onMerge(): void {
    // Strip the internal selected/disabled signals so only plain PropertyInfo data is emitted.
    const selectedProperties = this.selectedProperties().map(
      ({ selected: _selected, disabled: _disabled, ...propertyInfo }) => propertyInfo
    );
    this.merge.emit({ mergedName: this.mergedName().trim(), selectedProperties });
  }
}
