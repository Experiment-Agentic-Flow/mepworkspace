import { Component, input, output, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxScrollViewModule, DxTextBoxModule } from 'devextreme-angular';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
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

  readonly mergeableProperties = signal<MergeablePropertyItem[]>([]);

  readonly mergedName = signal('');
  readonly isMergedNameDisabled = signal(true);
  readonly isMergeButtonDisabled = signal(true);

  readonly showMergedNameError = computed(() =>
    !this.isMergedNameDisabled() && this.mergedName().trim().length === 0
  );

  // Exclude default LiveCount properties
  private readonly excludedPropertyIds = ['itemDescription', 'itemType', 'origin', 'documentName'];

  ngOnInit(): void {
    this.buildMergeablePropertiesList();
  }

  private buildMergeablePropertiesList(): void {
    const filteredProperties = this.activeColumnsList().filter((prop) => !this.excludedPropertyIds.includes(prop.id));

    this.mergeableProperties.set(
      filteredProperties.map((prop) => ({
        ...prop,
        selected: false,
        disabled: false,
      }))
    );
  }

  onPropertySelectionChange(property: MergeablePropertyItem): void {
    this.mergeableProperties.update((props) =>
      props.map((p) => (p.id === property.id ? { ...p, selected: !p.selected } : p))
    );

    const selectedItems = this.mergeableProperties().filter((p) => p.selected);
    const selectedCount = selectedItems.length;

    this.isMergedNameDisabled.set(selectedCount === 0);
    this.updateMergeButtonDisabled(selectedCount);

    if (selectedCount === 0) {
      this.mergedName.set('');
      this.mergeableProperties.update((props) => props.map((p) => ({ ...p, disabled: false })));
    } else if (selectedCount === 1) {
      const first = this.mergeableProperties().find((p) => p.selected)!;
      this.mergedName.set(first.name);
      const label = this.getPropertyTypeLabel(first.type);
      this.mergeableProperties.update((props) =>
        props.map((p) => (p.selected ? p : { ...p, disabled: this.getPropertyTypeLabel(p.type) !== label }))
      );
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

  onCancel(): void {
    this.close.emit();
  }

  onMergedNameChange(value: string): void {
    this.mergedName.set(value);
    const selectedCount = this.mergeableProperties().filter((p) => p.selected).length;
    this.updateMergeButtonDisabled(selectedCount);
  }

  private updateMergeButtonDisabled(selectedCount: number): void {
    this.isMergeButtonDisabled.set(selectedCount < 2 || this.mergedName().trim().length === 0);
  }

  onMerge(): void {
    //merge button functionality to be implemented in the future ticket
    this.close.emit();
  }
}
