import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import {
  ComparisonProductStatus,
  GetComparisonResultsResponseSummary,
} from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-comparison-status-tags',
  imports: [DecimalPipe, ModusWcIcon],
  templateUrl: './comparison-status-tags.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './comparison-status-tags.component.scss',
})
export class ComparisonStatusTagsComponent {
  readonly summary = input.required<GetComparisonResultsResponseSummary | null>();
  readonly isTotalFilterActive = input(false);
  readonly isNewFilterActive = input(false);
  readonly isUpdatedFilterActive = input(false);
  readonly isUnchangedFilterActive = input(false);
  readonly isCriticalFilterActive = input(false);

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
