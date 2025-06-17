import { Component, EventEmitter, Input, OnInit } from '@angular/core';
import { AppliedResultFilter } from '../../models/applied-result-filter';
import { IAppliedResultFilterPanelComponent } from '../../models/applied-result-filter-panel-component';
import {
  AppliedResultFilterComponentConfig,
  createAppliedResultFilterComponentConfig,
} from '../../models/applied-result-filter-component-config';

@Component({
  selector: 'mep-applied-result-filter',
  templateUrl: './applied-result-filter.component.html',
  styleUrls: ['./applied-result-filter.component.scss'],
  standalone: false
})
export class AppliedResultFilterComponent implements IAppliedResultFilterPanelComponent, OnInit {
  @Input() appliedResultFilters: Array<AppliedResultFilter> = [];
  @Input() resultsTotalCount: number = 0;
  @Input() config: AppliedResultFilterComponentConfig;
  filterSelected: EventEmitter<string> = new EventEmitter();
  clearAllFilters: EventEmitter<void> = new EventEmitter();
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
