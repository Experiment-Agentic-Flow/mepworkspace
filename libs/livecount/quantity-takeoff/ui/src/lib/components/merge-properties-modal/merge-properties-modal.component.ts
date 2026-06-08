import { Component, EventEmitter, Input, Output, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { DxScrollViewModule, DxTextBoxModule } from 'devextreme-angular';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-merge-properties-modal',
  templateUrl: './merge-properties-modal.component.html',
  styleUrls: ['./merge-properties-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslocoModule, DxScrollViewModule, DxTextBoxModule],
})
export class MergePropertiesModalComponent implements OnInit {
  @Input() activeColumnsList: PropertyInfo[] = [];

  @Output() mergePropertiesModalClosed = new EventEmitter<void>();

  mergeableProperties: PropertyInfo[] = [];
  isMergeButtonDisabled = true;

  //  Exclude default LiveCount properties
  private readonly excludedPropertyIds = ['itemDescription', 'itemType', 'origin', 'documentName'];

  ngOnInit(): void {
    this.buildMergeablePropertiesList();
  }

  private buildMergeablePropertiesList(): void {
    //  Use ONLY active properties
    const activeProperties = this.activeColumnsList;

    // Filter out excluded default LiveCount properties
    const filteredProperties = activeProperties.filter((prop) => !this.excludedPropertyIds.includes(prop.id));

    // Convert to MergeablePropertyItem with selection state
    this.mergeableProperties = filteredProperties.map((prop) => ({
      ...prop,
      selected: false,
    }));
  }

  onPropertySelectionChange(property: PropertyInfo & { selected?: boolean }): void {
    property.selected = !property.selected;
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
    this.mergePropertiesModalClosed.emit();
  }

  // As of now merge button is diabled still selection is not done
  onMerge(): void {}
}
