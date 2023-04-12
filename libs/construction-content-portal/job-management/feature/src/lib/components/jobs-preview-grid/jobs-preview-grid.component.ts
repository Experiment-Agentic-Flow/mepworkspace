import { Component, OnInit,} from '@angular/core';
import { JobsPreviewModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import jobsPreviewMock from './../../assets/json/jobsPreviewMock.json';
@Component({
  selector: 'mep-jobs-preview-grid',
  templateUrl: './jobs-preview-grid.component.html',
  styleUrls: ['./jobs-preview-grid.component.scss'],
})

export class JobsPreviewGridComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public jobsPreviewData: JobsPreviewModel [];
  private unsubscribe = new Subject<void>();
  columns: Array<any> = [];
  constructor() {}

  ngOnInit(): void {
    this.loadJobsData();
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  public loadJobsData() {
    this.jobsPreviewData = jobsPreviewMock;
    const maxLength = this.jobsPreviewData[0].exampleValues.length;
    for (var i: number = 0; i < maxLength; i++) {
      this.columns.push({
        minWidth:"100",
        dataField: 'exampleValues[' + i + ']',
        caption: 'exampleValues[' + i + ']'
      })
    }
  }
}
