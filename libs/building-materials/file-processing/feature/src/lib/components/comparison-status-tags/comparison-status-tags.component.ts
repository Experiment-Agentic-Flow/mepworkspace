import { Component, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ComparisonProductStatus } from '@hcworkspace/building-materials/file-processing/model';

export interface ComparisonSummary {
  totalProducts: number;
  newProducts: number;
  updatedProducts: number;
  unchangedProducts: number;
}

@Component({
  selector: 'mep-comparison-status-tags',
  imports: [DecimalPipe],
  templateUrl: './comparison-status-tags.component.html',
  styleUrl: './comparison-status-tags.component.scss',
})
export class ComparisonStatusTagsComponent {
  readonly summary = input.required<ComparisonSummary | null>();
  readonly isTotalFilterActive = input(false);
  readonly isNewFilterActive = input(false);
  readonly isUpdatedFilterActive = input(false);
  readonly isUnchangedFilterActive = input(false);

  readonly statusFilterClick = output<ComparisonProductStatus>();
  readonly totalFilterClick = output<void>();

  readonly ComparisonProductStatus = ComparisonProductStatus;

  onStatusClick(status: ComparisonProductStatus): void {
    this.statusFilterClick.emit(status);
  }

  onTotalClick(): void {
    this.totalFilterClick.emit();
  }
}
