import { Component, input, output, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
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
    property.selected = !property.selected;
    const selectedItems = this.mergeableProperties().filter((p) => p.selected);

    this.isMergedNameDisabled.set(selectedItems.length === 0);
    this.isMergeButtonDisabled.set(selectedItems.length < 2);

    if (selectedItems.length === 0) {
      this.mergedName.set('');
      this.mergeableProperties().forEach((p) => {
        p.disabled = false;
      });
    } else if (selectedItems.length === 1 && property.selected) {
      this.mergedName.set(property.name);
      const propertyTypeLabel = this.getPropertyTypeLabel(property.type);
      this.mergeableProperties().forEach((p) => {
        if (!p.selected) {
          p.disabled = this.getPropertyTypeLabel(p.type) !== propertyTypeLabel;
        }
      });
    }
    // Signal notification: in-place mutations above are invisible to Angular signals.
    // A new array reference is required to trigger OnPush change detection.
    this.mergeableProperties.update((props) => [...props]);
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
    //merge button functionality to be implemented in the future ticket
    this.close.emit();
  }
}
