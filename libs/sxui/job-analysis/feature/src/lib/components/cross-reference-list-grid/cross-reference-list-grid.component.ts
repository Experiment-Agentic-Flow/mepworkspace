import { Component, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-cross-reference-list-grid',
  templateUrl: './cross-reference-list-grid.component.html',
  styleUrls: ['./cross-reference-list-grid.component.scss'],
  standalone: false,
})
export class CrossReferenceListGridComponent implements OnInit {
  jobRequestDetailsData: PriceRequestDetails;
  breadcrumbList: Breadcrumb[];

  constructor(
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.jobRequestDetailsData = this.router.getCurrentNavigation()?.extras?.state?.data;
    if (!this.jobRequestDetailsData) {
      this.jobRequestDetailsData = JSON.parse(localStorage.getItem('jobRequestDetails'));
    }
  }
  ngOnInit(): void {
    this.breadcrumbList = [
      {
        id: 'jobAnalysisLink',
        name: this.translocoService?.translate(`jobAnalysis.jobAnalysisListGrid.jobAnalysis`),
        path: '/jobAnalysis',
      },
      {
        id: 'jobAnalysisId',
        name: this.jobRequestDetailsData?.jobId,
        path: '/jobAnalysis/priceRequestDetails',
      },
      {
        id: 'jobRequestId',
        name: this.translocoService?.translate(`jobAnalysis.jobAnalysisListGrid.alternateItemManagementTitle`),
        path: '',
      },
    ];
  }
}
