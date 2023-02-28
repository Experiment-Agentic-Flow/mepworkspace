import { JobConfigurationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-job-configuration-grid',
  templateUrl: './job-configuration-grid.component.html',
  styleUrls: ['./job-configuration-grid.component.scss'],
})

export class JobConfigurationGridComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public jobConfigData: JobConfigurationModel[];
  public importedHeadersCount: any;
  private unsubscribe = new Subject<void>();
  
  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.jobManagamentFacade.isJobConfigDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
      this.jobConfigData = res.jobConfigData;
      this.importedHeadersCount = res.jobConfigData.length;
    })
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}
