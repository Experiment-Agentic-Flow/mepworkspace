import { Component, OnInit } from '@angular/core';
import { ImportedFileHeader } from '@hcworkspace/construction-content-portal/job-management/model';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';

@Component({
  selector: 'mep-job-configuration',
  templateUrl: './job-configuration.component.html',
  styleUrls: ['./job-configuration.component.scss']
})
export class JobConfigurationComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public importedFileHeaders: ImportedFileHeader[];
  public primaryKey: string;

  constructor() { }

  ngOnInit(): void {
    this.importedFileHeaders = importedFileHeaders;
  }

}
