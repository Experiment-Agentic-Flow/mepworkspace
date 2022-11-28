import { Component, Input } from '@angular/core';
import { AppliedResultFilter } from '../../interfaces/applied-result-filter';
import { IAppliedResultFilterPanelComponent } from '../../interfaces/applied-result-filter-panel-component';
import { AppliedResultFilterComponentConfig } from '../../interfaces/applied-result-filter-component-config';

@Component({
  selector: 'mep-applied-result-filter',
  templateUrl: './applied-result-filter.component.html',
  styleUrls: ['./applied-result-filter.component.scss'],
})

export class AppliedResultFilterComponent implements IAppliedResultFilterPanelComponent {
  @Input() appliedResultFilters: Array<AppliedResultFilter> = [];
  @Input() config: AppliedResultFilterComponentConfig;
}
