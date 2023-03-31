import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobTransformationDerivedHeaderModel, JobTransformationDerivedUomModel, JobTransformationDerivedValueModel, JobTransformationModel, DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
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
  public derivedHeader : JobTransformationDerivedHeaderModel[];
  public derivedValue: JobTransformationDerivedValueModel[];
  public derivedUom: JobTransformationDerivedUomModel[];
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }
  
  ngOnInit(): void {
    this.getJobTransformDataAndSplit();
  }

  private getJobTransformDataAndSplit(): void {
    // this.jobManagamentFacade.isJobTransformDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
    //   this.derivedHeader = res.jobTransformData.map((item, i) => {
    //     return {id:item.id, derivedHeaderName : item.derivedHeaderName,derivedHeaderValue:item.derivedHeaderValue};
    //   });
    //   this.derivedValue = res.jobTransformData.map((item, i) => {
    //     return {id:item.id, derivedValueName : item.derivedValueName,derivedSampleValue:item.derivedSampleValue};
    //   });
    //   this.derivedUom = res.jobTransformData.map((item, i) => {
    //     return {id:item.id, derivedUomName : item.derivedUomName,derivedUomValue:item.derivedUomValue};
    //   });
    //   this.jobTransformData = res.jobTransformData;
    // })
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
