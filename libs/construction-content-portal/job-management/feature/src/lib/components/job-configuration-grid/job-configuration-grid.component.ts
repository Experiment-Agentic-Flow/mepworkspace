import { ApprovalStatusEnum, JobConfigurationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-job-configuration-grid',
  templateUrl: './job-configuration-grid.component.html',
  styleUrls: ['./job-configuration-grid.component.scss'],
})

export class JobConfigurationGridComponent implements OnInit {

  @Output() emitApprovalStatusValue: EventEmitter<any> = new EventEmitter();
  @Output() emitMappedToValue: EventEmitter<any> = new EventEmitter();
  @Input() jobConfigData: JobConfigurationModel[];
  readonly translationBaseSelector = 'jobManagement';
  //public jobConfigData: JobConfigurationModel[];
  public importedHeadersCount: any;
  private unsubscribe = new Subject<void>();


  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router) {}

  ngOnInit(): void {
    this.loadJobsData();
    this.receiveMappedToValue();
    this.receiveApprovalStatusValue();

  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  public receiveMappedToValue(){
    let mappedToValueStatus: boolean = true;
    this.jobConfigData.filter(res=>{
      if(!res.mappedTo){
       mappedToValueStatus = false;
       return
      }
    })
    this.emitMappedToValue.emit(mappedToValueStatus);
  }

  public receiveApprovalStatusValue() {
    let mappedToValueStatus: boolean = true;
    this.jobConfigData.filter(res=>{
      if(res.approvalStatus === ApprovalStatusEnum.NotApproved){
        mappedToValueStatus = false;
        return;
      }
    })
    this.emitApprovalStatusValue.emit(mappedToValueStatus);
  }

  private loadJobsData() {
    this.importedHeadersCount = this.jobConfigData.length;
    // this.jobManagamentFacade.isJobConfigDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
    //   this.jobConfigData = res.jobConfigData;
    //   this.importedHeadersCount = res.jobConfigData.length;
    // });
  }

}
