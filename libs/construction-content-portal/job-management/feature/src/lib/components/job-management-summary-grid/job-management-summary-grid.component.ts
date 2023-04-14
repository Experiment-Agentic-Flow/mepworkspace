import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AssigneeListModel,
  JobsModel,
  JobManagementStatus,
  JobConfigurationModel,
} from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable, Subject } from 'rxjs';
import assigneeMockData from './../../assets/json/assigneeList.json';
import jobsList from './../../assets/json/job-summary.json';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
@Component({
  selector: 'mep-job-management-summary-grid',
  templateUrl: './job-management-summary-grid.component.html',
  styleUrls: ['./job-management-summary-grid.component.scss'],
})
export class JobManagementSummaryGridComponent implements OnInit, OnDestroy {
  readonly translationBaseSelector = 'jobManagement';
  public prioritiesList = ['High', 'Low', 'Medium'];
  public assigneeList: AssigneeListModel[];
  public jobs: JobsModel[];
  public isJobImportDialogVisible$: Observable<boolean>;
  public isAddNewMfrDialogVisible$: Observable<boolean>;
  public isConfigExistsFlag = false;
  public manufacturerName: string;
  private unsubscribe = new Subject<void>();
  public parentDialogName: string;
  public jobConfigData: JobConfigurationModel = {
    id: null,
    importedFileHeader: null,
    sampleValue: null,
    mappedTo: null,
    businessRule: null,
    notes: null,
    mapStatus: null,
    approvalStatus: null,
  };

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.getJobs();
    this.isJobImportDialogVisible$ = this.jobManagamentFacade.isJobImportDialogVisible$;
    this.isAddNewMfrDialogVisible$ = this.jobManagamentFacade.isAddNewMfrDialogVisible$;
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobs = jobsList;
    this.assigneeList = assigneeMockData;
  }

  public onJobImportDialogOpen() {
    this.jobManagamentFacade.handleJobImportDialog(true);
  }

  public onJobNameClick(data) {
    this.manufacturerName = data.parentName;
    let breadCrumbs = [
      {
        name: this.translocoService.translate(`jobManagement.title`),
        path: '/jobManagement',
      },
    ];
    switch (data.status) {
      case JobManagementStatus.HeaderMapping:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.jobConfiguration`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfiguration'], {
          state: {
            breadCrumbs: breadCrumbs
          },
        })
        break;
      case JobManagementStatus.HeaderMappingApproved:
        this.isConfigExistsFlag = true;
        break;
      case JobManagementStatus.DerivedHeaderInProgress:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.jobTransformation`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobTransformation'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.ConfigurationApprovalPending:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.jobConfigurationReview`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfigurationReview'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.ConfigurationReworkRequired:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.configurationRework`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfigurationRework'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.AttributeValueMapping:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.attributeValueMapping`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/attributeValueMapping'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.CoreValueMapping:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.coreValueMapping`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/coreValueMapping'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.SpecificationValueMapping:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.specificationValueMapping`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/specificationValueMapping'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.PriceValueMapping:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.priceValueMapping`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/priceValueMapping'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
    }
  }

  public statusCheck(status: string) {
    switch (status) {
      case JobManagementStatus.HeaderMapping:
        return true;
      case JobManagementStatus.HeaderMappingApproved:
        return true;
      case JobManagementStatus.DerivedHeaderInProgress:
        return true;
      case JobManagementStatus.ConfigurationApprovalPending:
        return true;
      case JobManagementStatus.ConfigurationReworkRequired:
        return true;
      case JobManagementStatus.AttributeValueMapping:
        return true;
      case JobManagementStatus.CoreValueMapping:
        return true;
      case JobManagementStatus.SpecificationValueMapping:
        return true;
      case JobManagementStatus.PriceValueMapping:
        return true;
    }
  }

  public onConfigExistsDialogClose() {
    this.isConfigExistsFlag = false;
  }

  public onConfigExistsDialogOpen() {
    const breadCrumbs = [
      {
        name: this.translocoService.translate(`jobManagement.title`),
        path: '/jobManagement',
      },
      {
        name: this.translocoService.translate(`jobManagement.jobConfiguration`) + ' (' + this.manufacturerName + ')',
        path: '',
      },
    ]
    localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    this.router.navigate(['/jobManagement/jobConfiguration'], {
      state: {
        breadCrumbs: breadCrumbs,
      },
    })
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
