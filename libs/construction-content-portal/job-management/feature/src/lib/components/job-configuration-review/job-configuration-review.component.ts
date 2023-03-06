import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { AddNewHeaderDialog, JobConfigurationReviewModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import importedFileHeaders from '../../assets/json/jobConfigurationReviewMock1.json';
@Component({
  selector: 'mep-job-configuration-review',
  templateUrl: './job-configuration-review.component.html',
  styleUrls: ['./job-configuration-review.component.scss']
})

export class JobConfigurationReviewComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public importedFileHeaders: JobConfigurationReviewModel[];
  public primaryKey: string;
  public userInputCount: number = 0;
  public suggestedMapCount: number = 0;
  public tabDisabled: boolean = true;
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.importedFileHeaders = importedFileHeaders;
    this.jobManagamentFacade.isJobConfigReviewDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
      debugger;
      res.jobConfigReviewData.forEach(el=> {
        switch(el.mapStatus) {
          case 'User Input':
            this.userInputCount++;
            break;
          case 'Suggested Map':
            this.suggestedMapCount++;
            break;
        }
      })
    })
  }

  public onJobConfigReviewDialogClose(): void {
    const onJobConfigReviewDialogClose = {
      name: "",
      flag: false,
      jobConfigReviewData: []
    }
    this.jobManagamentFacade.handleJobConfigReviewDialog(onJobConfigReviewDialogClose);
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile(){
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  public onAddNewHeaderDialogOpen() {
    let newHeader: AddNewHeaderDialog = {
      flag: true,
      newHeaderData: {
        id: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: false
    }
  };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
