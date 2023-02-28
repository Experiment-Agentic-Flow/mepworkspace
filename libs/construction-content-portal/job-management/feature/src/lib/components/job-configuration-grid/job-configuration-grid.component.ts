import { Component, OnInit } from '@angular/core';
import mockData from './../../assets/json/jobConfigurationMock1.json';
@Component({
  selector: 'mep-job-configuration-grid',
  templateUrl: './job-configuration-grid.component.html',
  styleUrls: ['./job-configuration-grid.component.scss'],
})

export class JobConfigurationGridComponent implements OnInit {
  
  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public jobConfigData = mockData;
  public importedHeadersCount: any;

  constructor() {}

  ngOnInit(): void {
    this.importedHeadersCount = mockData.length;
  }

}
