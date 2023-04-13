import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import mockData from './../../assets/json/mockdata.json';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
})
export class PriceRequestListGridComponent implements OnInit {
  priceRequestListDataSource: DataSource;
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;
  
  constructor(
    private router: Router,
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

  ngOnInit(): void {}

  getTranslation = (count: number) => {
    return count > 1 ? 'jobs' : 'job';
  };

  onCellClick = (e: CellClickEvent) => {
    if (e.column.dataField === 'alt') {
      return;
    }
    const breadCrumbs = [
      {
        id:"jobAnalysisLink",
        name: this.translocoService?.translate(`jobAnalysis.jobAnalysisListGrid.jobAnalysis`),
        path: '/jobAnalysis',
      },
      {
        id:"jobAnalysisId",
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
}
