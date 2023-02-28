import { Component, OnInit } from '@angular/core';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
})
export class PriceRequestListGridComponent implements OnInit {
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;

  constructor() {}

  ngOnInit(): void {}

  getTranslation = (count: number) => {
    if (count > 1) {
      return 'jobs';
    } else {
      return 'job';
    }
  };
}
