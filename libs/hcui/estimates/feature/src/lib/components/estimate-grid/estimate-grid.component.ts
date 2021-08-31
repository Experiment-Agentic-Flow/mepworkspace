import * as $ from 'jquery';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { ActivatedRoute } from '@angular/router';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DxPopupComponent } from 'devextreme-angular';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { EstimatesFacade, EstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { map, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import {
  defaultCreateToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
})
export class EstimateGridComponent implements OnInit, OnDestroy {
  isAlive = true;
  gridOptions: MEPGridOptions;
  estimates: DataSource;
  toolbarItems = [];
  user: string;
  estimateViewModel: EstimateViewModel;
  isNewEstimate: boolean;
  private selectedRows = new BehaviorSubject<EstimateViewModel[]>([]);

  @ViewChild(DxPopupComponent, { static: true }) estimatePopup: DxPopupComponent;
  isCreateEstimatePopUpVisible: boolean;
  featureWbs: boolean;

  constructor(
    private gridConfig: EstimateGridConfig,
    private estimatesFacade: EstimatesFacade,
    private translocoService: TranslocoService,
    private route: ActivatedRoute,
    private stateService: StateService
  ) {
    this.gridOptions = this.gridConfig.options;
    this.createGridOptions();
  }

  ngOnInit(): void {
    this.estimatesFacade.allEstimates$
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.estimatesFacade.loaded$)
      )
      .subscribe(([allEstimates, loaded]) => {
        if (loaded) {
          this.estimates = new DataSource({
            store: new ArrayStore({
              key: 'id',
              data: allEstimates,
            }),
          });
          this.gridOptions.dataSource = this.estimates;
        }
      });

    this.user = this.route.snapshot.data['user'];
    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
    });
    this.prepareGridToolBar();
  }

  onRowDblClick = (e) => {
    this.stateService.resetUnassignedScheduleItems();
    this.estimatesFacade.selectEstimate(e.data.id);
    if (this.featureWbs) {
      this.stateService.resetLastUserWbsNode();
    }
  };

  private createGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onToolbarPreparing = (e) => (e.toolbarOptions.elementAttr = { id: 'estimateGridToolbar' });
    this.gridOptions.toolbarOptions.visible = true;
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const noDataContainer = $('#noDataContainer');

      setTimeout(() => {
        noDataSpan.html(noDataContainer.html());
      }, 100);
    }
  }

  createEstimate() {
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.isCreateEstimatePopUpVisible = true;
    this.isNewEstimate = true;
  }

  editEstimate() {
    this.selectedRows.asObservable().subscribe((row) => {
      this.estimateViewModel = row[0];
    });

    this.isCreateEstimatePopUpVisible = true;
    this.isNewEstimate = false;
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  prepareGridToolBar() {
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultEditToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.editEstimate();
        },
      },
      {
        ...defaultCreateToolbarItem,
        disableItem$: of(false),
        text: this.translocoService.translate('estimates.createEstimate'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createEstimate();
        },
      },
    ];
  }

  onClosePopup() {
    this.isCreateEstimatePopUpVisible = false;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
