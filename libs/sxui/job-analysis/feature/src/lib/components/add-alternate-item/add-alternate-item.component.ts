import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { AltItem, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import { TranslocoService } from '@jsverse/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { AltItemsSearchConfigFactory } from '../../search-config/alt-items-search-config.factory';
@Component({
  selector: 'mep-add-alternate-item',
  templateUrl: './add-alternate-item.component.html',
  styleUrls: ['./add-alternate-item.component.scss'],
  standalone: false,
})
export class AddAlternateItemComponent implements OnInit {
  breadcrumbList: Breadcrumb[];
  jobRequestDetailsData: PriceRequestDetails;
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private searchConfigFactory: AltItemsSearchConfigFactory
  ) {}

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.text = 'Add';
    this.contentSearchOptions.searchResults.enableMultiSelect = true;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchConfigFactory.getSearchConfig().subscribe((searchConfig) => {
      this.contentSearchOptions.providers = [searchConfig];
    });

    this.jobRequestDetailsData = this.router.getCurrentNavigation()?.extras?.state?.data;
    if (!this.jobRequestDetailsData) {
      this.jobRequestDetailsData = JSON.parse(localStorage.getItem('jobRequestDetails'));
    }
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
        path: '/jobAnalysis/priceRequestDetails/alternateItemManagement',
      },
      {
        id: 'addAlternateItem',
        name: this.translocoService?.translate(`jobAnalysis.jobAnalysisListGrid.addItem`),
        path: '/jobAnalysis/priceRequestDetails/addAlternateItem',
      },
    ];
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((item) => {
      let data = JSON.parse(localStorage.getItem('jobRequestDetails'));
      const modifiedArray = item.data.map((altItem) => {
        return {
          ...altItem,
          alternateSource: 'Custom',
        };
      });
      const mergedArray = data.altItems.concat(modifiedArray);
      // Reassigning id for duplicate issue as we are using mock data for grid
      mergedArray.forEach((altItem: AltItem, i: number) => (altItem.id = i + 1));
      data.altItems = mergedArray;
      this.router.navigate(['/jobAnalysis/priceRequestDetails/alternateItemManagement'], {
        state: {
          data: data,
        },
      });
    });
  }
}
