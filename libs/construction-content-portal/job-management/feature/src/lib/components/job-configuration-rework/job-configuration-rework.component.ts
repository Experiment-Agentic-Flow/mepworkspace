import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobConfigurationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-job-configuration-rework',
  templateUrl: './job-configuration-rework.component.html',
  styleUrls: ['./job-configuration-rework.component.scss'],
})
export class JobConfigurationReworkComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public importedHeadersCount: number;
  public jobConfigReworkData: JobConfigurationModel[];
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.onJobConfigReworkPopulateData();
  }

  public onJobConfigReworkDialogClose() {
    let jobConfigReworkClose = {
      name: '',
      flag: false,
      jobConfigData: [],
    };
    this.jobManagamentFacade.handleJobConfigReworkDialog(jobConfigReworkClose);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile() {
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  private onJobConfigReworkPopulateData() {
    this.jobManagamentFacade.isJobConfigReworkDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      this.jobConfigReworkData = res.jobConfigData;
      this.importedHeadersCount = res.jobConfigData.length;
    });
  }
}
