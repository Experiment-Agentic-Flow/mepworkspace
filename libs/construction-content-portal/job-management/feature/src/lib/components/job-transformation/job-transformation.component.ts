import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobTransformationModel, DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-job-transformation',
  templateUrl: './job-transformation.component.html',
  styleUrls: ['./job-transformation.component.scss']
})

export class JobTransformationComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public jobTransformData: JobTransformationModel[];
  public importedHeadersCount: any;
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.jobManagamentFacade.isJobTransformDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
      this.jobTransformData = res.jobTransformData;
      this.importedHeadersCount = res.jobTransformData.length;
    })
  }

  public onJobTransformDialogClose(): void {
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.JobTransformation
    }
    this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);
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
}
