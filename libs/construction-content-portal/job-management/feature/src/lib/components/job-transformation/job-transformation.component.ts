import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobTransformationDerivedHeaderModel, JobTransformationDerivedUomModel, JobTransformationDerivedValueModel, JobTransformationModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import jobTransformMockData from './../../assets/json/jobTransformationMock1.json';
import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-job-transformation',
  templateUrl: './job-transformation.component.html',
  styleUrls: ['./job-transformation.component.scss']
})

export class JobTransformationComponent implements OnInit, CanComponentDeactivate {

  readonly translationBaseSelector = 'jobManagement';
  public jobTransformData: JobTransformationModel[];
  public derivedHeader : JobTransformationDerivedHeaderModel[];
  public derivedValue: JobTransformationDerivedValueModel[];
  public derivedUom: JobTransformationDerivedUomModel[];
  public breadcrumbList: Breadcrumb[] = [];
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(private router: Router, private translocoService: TranslocoService) { }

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
  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            elementAttr: { class: 'modal-delete-button' },
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }
}
