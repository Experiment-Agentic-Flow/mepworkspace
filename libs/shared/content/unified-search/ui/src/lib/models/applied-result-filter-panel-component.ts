import { EventEmitter } from '@angular/core';
import { AppliedResultFilter } from './applied-result-filter';

export interface IAppliedResultFilterPanelComponent {
  appliedResultFilters: Array<AppliedResultFilter>;
  filterSelected: EventEmitter<string>;
  clearAllFilters: EventEmitter<void>;
  resultsTotalCount: number;
}
