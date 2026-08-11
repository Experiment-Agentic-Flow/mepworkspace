import { Component, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UpdateHistoryGridConfig } from './configuration/update-history-grid-config';
import { UpdateHistoryGridColumnDefinition } from './configuration/update-history-grid-column-definition';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Activity } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

@Component({
  selector: 'mep-update-history-grid',
  templateUrl: './update-history-grid.component.html',
  styleUrls: ['./update-history-grid.component.scss'],
  providers: [UpdateHistoryGridConfig, UpdateHistoryGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UpdateHistoryGridComponent implements OnInit {
  @Input() activities: Array<Activity>;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;

  constructor(private gridConfig: UpdateHistoryGridConfig) {}

  ngOnInit(): void {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = defaultMEPGridOptions;
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.activities || [];
  }
}
