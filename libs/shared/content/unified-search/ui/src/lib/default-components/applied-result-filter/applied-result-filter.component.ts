import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { AppliedResultFilter } from '../../models/applied-result-filter';
import {
  AppliedResultFilterComponentConfig,
  createAppliedResultFilterComponentConfig,
} from '../../models/applied-result-filter-component-config';

@Component({
  selector: 'mep-applied-result-filter',
  templateUrl: './applied-result-filter.component.html',
  styleUrls: ['./applied-result-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppliedResultFilterComponent implements OnInit {
  @Input() appliedResultFilters: Array<AppliedResultFilter> = [];
  @Input() config: AppliedResultFilterComponentConfig;
  @Output() filterSelected: EventEmitter<string> = new EventEmitter();
  @Output() clearAllFilters: EventEmitter<void> = new EventEmitter();
  appliedResultFilterConfig: AppliedResultFilterComponentConfig;

  ngOnInit() {
    this.appliedResultFilterConfig = createAppliedResultFilterComponentConfig(this.config);
  }

  clearSelectedFilter(id: string) {
    this.filterSelected.emit(id);
  }

  clearFilters() {
    this.clearAllFilters.emit();
  }
}
