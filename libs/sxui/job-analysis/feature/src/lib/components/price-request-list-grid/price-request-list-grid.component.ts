import { Component, OnInit } from '@angular/core';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
})
export class PriceRequestListGridComponent implements OnInit {
  priceRequestListDataSource: DataSource;
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;

  constructor() {
    this.priceRequestListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.priceRequestList,
      }),
      requireTotalCount: true,
    });
  }

  ngOnInit(): void {}

  getTranslation = (count: number) => {
    if (count > 1) {
      return 'jobs';
    } else {
      return 'job';
    }
  };
}
