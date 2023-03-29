import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ExportItem, JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import mockData from './../../assets/json/mockdata.json';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
})
export class PriceRequestListGridComponent implements OnInit {
  private readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';
  priceRequestListDataSource: DataSource;
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;
  exportItems: ExportItem[] = [];
  constructor(
    private router: Router,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {
    this.priceRequestListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.priceRequestList,
      }),
      requireTotalCount: true,
    });
  }

  ngOnInit(): void {
    this.assignExportItems();
  }

  private assignExportItems() {
    this.exportItems = [
      {
        id: 1,
        name: this.getTranslatedValue(this.translationBaseSelector + '.allItems'),
        icon: '/assets/images/all-items.svg',
      },
      {
        id: 2,
        name: `${this.getTranslatedValue(this.translationBaseSelector + '.itemsWithNoMatch')} (4506)`,
        icon: '/assets/images/no-match.svg',
      },
      {
        id: 3,
        name: `${this.getTranslatedValue(this.translationBaseSelector + '.itemsWithNoPrice')} (4152)`,
        icon: '/assets/images/no-pricing.svg',
      },
      {
        id: 4,
        name: this.getTranslatedValue(this.translationBaseSelector + '.crossRefTemplate'),
        icon: '/assets/images/cross-reference.svg',
      },
    ];
  }

  getTranslation = (count: number) => {
    return count > 1 ? 'jobs' : 'job';
  };

  onCellClick = (e: CellClickEvent) => {
    if (e.column.dataField === 'alt') {
      return;
    }
    const breadCrumbs = [
      {
        name: 'job Analysis',
        path: '/jobAnalysis',
      },
      {
        name: e.data.id,
        path: '',
      },
    ]
    localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    this.router.navigate(['/jobAnalysis/priceRequestDetail'], {
      state: {
        breadCrumbs: breadCrumbs,
      },
    });
  };

  onItemClick(event) {
    let message: string;
    if (event.itemData.id === 4) {
      message = this.getTranslatedValue(this.translationBaseSelector + '.templateDownloaded');
    } else {
      message = this.getTranslatedValue(this.translationBaseSelector + '.itemsDownloaded');
    }
    this.toastService.success(message);
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }
}
