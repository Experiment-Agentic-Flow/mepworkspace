import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  AssigneeListModel,
  JobsModel,
  JobManagementStatus,
  JobConfigurationModel,
} from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable, Subject } from 'rxjs';
import assigneeMockData from './../../assets/json/assigneeList.json';
import jobsList from './../../assets/json/job-summary-dashboard.json';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { DxTreeListComponent } from 'devextreme-angular';
@Component({
  selector: 'mep-job-management-summary-grid',
  templateUrl: './job-management-summary-grid.component.html',
  styleUrls: ['./job-management-summary-grid.component.scss'],
})
export class JobManagementSummaryGridComponent implements OnInit, OnDestroy {

  @ViewChild(DxTreeListComponent, { static: false }) treeList: DxTreeListComponent;
  readonly translationBaseSelector = 'jobManagement';
  public jobHeaderInterval = ['Job Name', 'Property Groups'];
  public jobHeaderFilter: any = [];
  public jobValue : any = [];
  public jobValueList: any = [];
  public propertyGroup: any = [];
  public propertyGroupList: any = [];
  public flattenData: any = [];
  public prioritiesList = ['High', 'Low', 'Medium'];
  public assigneeList: AssigneeListModel[];
  public jobsDataSource: JobsModel[];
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
  public expanded: Boolean = false;
  public expandedRowKeys: Number[] = [];
  public disableExpandBtn: boolean = false;

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.getJobs();
    this.isJobImportDialogVisible$ = this.jobManagamentFacade.isJobImportDialogVisible$;
    this.isAddNewMfrDialogVisible$ = this.jobManagamentFacade.isAddNewMfrDialogVisible$;
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobsDataSource = jobsList;
    this.assigneeList = assigneeMockData;
    this.flattenData = this.flattenArray(jobsList);
    this.getJobNames(this.flattenData);
    this.getPropertyGroups(this.flattenData);
    this.jobHeaderFilter = [
      {
        text: 'Job Name',
        value: this.jobValueList,
        items: this.jobValue
      },
      {
        text: 'Property Groups',
        value: this.propertyGroupList,
        items: this.propertyGroup
      }
    ]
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
	      break;
      case JobManagementStatus.JobReviewPublish:
        breadCrumbs.push({ name: this.translocoService.translate(`jobManagement.changeSummary`) + ' (' + this.manufacturerName + ')', path: '' });
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobReviewPublish'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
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
	    case JobManagementStatus.JobReviewPublish:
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

  public expandCollapse(): void {
    this.expandedRowKeys = [];
    this.expanded = !this.expanded;
  }

  public clearFilters(): void {
    this.treeList.instance.clearFilter();
  }

  public onContentReady(e) {
    e.component.getCombinedFilter() ? this.disableExpandBtn = true : this.disableExpandBtn = false;
  }

  public flattenArray(array) {
    let propertyGroups = [];
    const flattenMembers = array.map(m => {
      if (m.propertyGroups && m.propertyGroups.length) {
        propertyGroups = [...propertyGroups, ...m.propertyGroups];
      }
      return m;
    });
    return flattenMembers.concat(propertyGroups.length ? this.flattenArray(propertyGroups) : propertyGroups);
  }

  public getJobNames(arrayData) {
   arrayData.filter(val => {
      if (val.name === val.parentName) {
        this.jobValue.push({
          text: val.parentName,
          value: ['parentName', 'contains', val.parentName]
        });
        this.jobValueList.push(
          ['parentName', 'contains', val.parentName] ,'or'
        );
      }
    });
    
    if (this.jobValue) {
      this.jobValue = this.jobValue.filter((v, i, a) => a.findIndex(v2 => ['text'].every(k => v2[k] === v[k])) === i);
      this.jobValue = this.jobValue.sort((a, b) => a.text.localeCompare(b.text));
      this.jobValueList.pop();
    }
  }

  public getPropertyGroups(arrayData) {
    let propGroupData = [];
    arrayData.filter(val => {
      if (val.name !== val.parentName) {
        propGroupData.push({
          text: val.name,
          value: ['name', 'contains', val.name]
        });
      }
    });

    if (propGroupData) {
      propGroupData = propGroupData.filter((v, i, a) => a.findIndex(v2 => ['text'].every(k => v2[k] === v[k])) === i);
      propGroupData = propGroupData.sort((a, b) => a.text.localeCompare(b.text));
      this.propertyGroup = propGroupData;

      propGroupData.map((data) => {
        this.propertyGroupList.push(['name', 'contains', data.text], 'or');
      });
      this.propertyGroupList.pop();
    }
  }

}
