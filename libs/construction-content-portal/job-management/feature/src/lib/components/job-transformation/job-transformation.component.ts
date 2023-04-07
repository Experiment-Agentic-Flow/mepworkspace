import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobTransformationDerivedHeaderModel, JobTransformationDerivedUomModel, JobTransformationDerivedValueModel, JobTransformationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import jobTransformMockData from './../../assets/json/jobTransformationMock1.json';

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
  public breadcrumbList: Breadcrumb[] = [];

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.getJobTransformDataAndSplit();
    this.assignDefaultData();
  }

  public assignDefaultData():void {
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  private getJobTransformDataAndSplit(): void {
    this.jobTransformData = jobTransformMockData;
      this.derivedHeader = this.jobTransformData.map((item, i) => {
        return {id:item.id, derivedHeaderName : item.derivedHeaderName,derivedHeaderValue:item.derivedHeaderValue};
      });
      this.derivedValue = this.jobTransformData.map((item, i) => {
        return {id:item.id, derivedValueName : item.derivedValueName,derivedSampleValue:item.derivedSampleValue};
      });
      this.derivedUom = this.jobTransformData.map((item, i) => {
        return {id:item.id, derivedUomName : item.derivedUomName,derivedUomValue:item.derivedUomValue};
      });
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