import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-job-configuration',
  templateUrl: './job-configuration.component.html',
  styleUrls: ['./job-configuration.component.scss']
})
export class JobConfigurationComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';

  constructor() { }

  ngOnInit(): void {
  }

}
