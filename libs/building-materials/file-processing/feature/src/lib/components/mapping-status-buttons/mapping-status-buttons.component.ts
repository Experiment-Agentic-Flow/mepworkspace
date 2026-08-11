import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { MappingStepStatus } from '@hcworkspace/building-materials/file-processing/model';
import { ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';

export interface MappingStatusCounts {
  mapped: number;
  unmapped: number;
  ignored: number;
}

export interface UnmappedRequiredField {
  name: string;
}

@Component({
  selector: 'mep-mapping-status-buttons',
  imports: [ModusWcIcon, ModusWcTooltip],
  templateUrl: './mapping-status-buttons.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mapping-status-buttons.component.scss',
})
export class MappingStatusButtonsComponent {
  readonly statusCounts = input.required<MappingStatusCounts>();
  readonly unmappedRequiredFields = input<UnmappedRequiredField[]>([]);
  readonly isMappedFilterActive = input(false);
  readonly isUnmappedFilterActive = input(false);
  readonly isIgnoredFilterActive = input(false);

  readonly filterClick = output<MappingStepStatus>();

  readonly isRequiredFieldsPopupOpen = signal(false);
  readonly MappingStepStatus = MappingStepStatus;

  readonly unmappedRequiredCount = computed(() => this.unmappedRequiredFields().length);

  onFilterClick(status: MappingStepStatus): void {
    this.filterClick.emit(status);
  }

  showRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(true);
  }

  hideRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(false);
  }
}
