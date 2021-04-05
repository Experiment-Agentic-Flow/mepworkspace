import { RequestOptions, EstimateLineItemService, FilterOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'hcworkspace-procurement-list',
  templateUrl: './procurement-list.component.html',
  styleUrls: ['./procurement-list.component.scss'],
})
export class ProcurementListComponent implements OnInit {
  gridOptions: MEPGridOptions;
  auditTrail: DataSource;

  constructor(private estimateLineItemService: EstimateLineItemService) {
    this.gridOptions = defaultMEPGridOptions;
    this.gridOptions.remoteOperations = true;
  }

  ngOnInit(): void {
    const filter = { estimateId: "75db3ee2-c57b-456f-850a-8d92f4f20d2f" };
    const requestOptions: RequestOptions = {
      filterOptions: filter,
    };
    this.auditTrail = this.estimateLineItemService.loadItems(this.auditTrail, "a1795b182571162dee2730eceb48159f",  requestOptions);
    this.gridOptions.dataSource = this.auditTrail;
  }
}
