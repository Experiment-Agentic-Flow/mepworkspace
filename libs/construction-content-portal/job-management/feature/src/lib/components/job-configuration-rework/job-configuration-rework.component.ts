import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobConfigurationModel, AddNewHeaderDialog, DialogNameEnum, ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/job-management/model';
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
  public reSubmitButtonStatus: boolean = true;
  private unsubscribe = new Subject<void>();
  public tabDisabled: boolean = true;

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.onJobConfigReworkPopulateData();
    this.receiveApprovalStatusValue();
  }

  public onJobConfigReworkDialogClose() {
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.JobConfigurationRework
    }
    this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);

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

  public onAddNewHeaderDialogOpen() {
    let newHeader: AddNewHeaderDialog = {
      flag: true,
      jobConfigData: this.jobConfigReworkData,
      newHeaderData: {
        id: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: null
    }
  };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public receiveApprovalStatusValue() {
    this.reSubmitButtonStatus = false;
    this.jobConfigReworkData.filter(res=>{
      if(res.approvalStatus === ApprovalStatusEnum.NotApproved){
        this.reSubmitButtonStatus = true;
        return;
      }
    })
  }

  private onJobConfigReworkPopulateData() {
    // this.jobManagamentFacade.isJobConfigReworkDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
    //   this.jobConfigReworkData = res.jobConfigData;
    //   this.importedHeadersCount = res.jobConfigData.length;
    // });
  }
}
