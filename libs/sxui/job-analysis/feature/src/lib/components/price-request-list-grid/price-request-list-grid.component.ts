import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import mockData from './../../assets/json/mockdata.json';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
})
export class PriceRequestListGridComponent implements OnInit {
  priceRequestListDataSource: DataSource;
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;
  requestedDateOption: string = "between";
  startDate: any;
  endDate: any;
  isBusy = true;

  @ViewChild('priceRequestDataGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private jobAnalysisFacade: JobAnalysisFacade,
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
    // todo: this is just for testing spinner, will remove setTimeout once we have real data on this page
    setTimeout(() => this.isBusy = false);
  }

  getTranslation = (count: number) => {
    return count > 1 ? 'jobs' : 'job';
  };

  onRowDoubleClick = (e: CellClickEvent) => {
    this.jobAnalysisFacade.setSelectedPriceRequestId(e.data.id);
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
    this.router.navigate(['/jobAnalysis/priceRequestDetails'], {
      state: {
        breadCrumbs: breadCrumbs,
      },
    });
  }

  onDateFilterPreparing(e) {
    if (e.parentType === "filterRow" && e.dataField === "requested") {
      if (e.placeholder === "Start") {
        e.editorOptions.onInitialized = (args) => {
          this.startDate = args.component;
        }

        const defaultHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = (args) => {
          const min = args.component.option("value");
          this.endDate.option("min", min);

          defaultHandler(args);
        }
      } else if (e.placeholder === "End") {
        e.editorOptions.onInitialized = (args) => {
          this.endDate = args.component;
        }

        const defaultHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = (args) => {
          const min = args.component.option("value");
          this.startDate.option("max", min);

          defaultHandler(args);
        }
      }
    }
  }

}
