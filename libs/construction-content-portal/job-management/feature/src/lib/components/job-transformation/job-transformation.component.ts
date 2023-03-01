import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobTransformationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-job-transformation',
  templateUrl: './job-transformation.component.html',
  styleUrls: ['./job-transformation.component.scss']
})

export class JobTransformationComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement.jobTransformation';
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
    const onJobTransformDialogClose = {
      name: "",
      flag: false,
      jobTransformData:[]
    }
    this.jobManagamentFacade.handleJobTransformDialog(onJobTransformDialogClose);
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
