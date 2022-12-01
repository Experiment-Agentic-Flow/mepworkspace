import { Component, Input, OnInit } from '@angular/core';
import { AppliedResultFilter } from '../../models/applied-result-filter';
import { IAppliedResultFilterPanelComponent } from '../../models/applied-result-filter-panel-component';
import { AppliedResultFilterComponentConfig, createAppliedResultFilterComponentConfig } from '../../models/applied-result-filter-component-config';

@Component({
  selector: 'mep-applied-result-filter',
  templateUrl: './applied-result-filter.component.html',
  styleUrls: ['./applied-result-filter.component.scss'],
})

export class AppliedResultFilterComponent implements IAppliedResultFilterPanelComponent, OnInit {
  @Input() appliedResultFilters: Array<AppliedResultFilter> = [];
  @Input() config: AppliedResultFilterComponentConfig;
  appliedResultFilterConfig: AppliedResultFilterComponentConfig;

  ngOnInit() {
    this.appliedResultFilterConfig = createAppliedResultFilterComponentConfig(this.config);
  }
}
