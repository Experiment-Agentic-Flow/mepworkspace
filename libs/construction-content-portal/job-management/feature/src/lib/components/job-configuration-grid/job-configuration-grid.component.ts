import { ApprovalStatusEnum, JobConfigurationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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
  public importedHeadersCount: any;
  
  constructor() {}

  ngOnInit(): void {
    this.loadJobsData();
    this.receiveMappedToValue();
    this.receiveApprovalStatusValue();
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
    this.importedHeadersCount = this.jobConfigData?.length;
  }
}
