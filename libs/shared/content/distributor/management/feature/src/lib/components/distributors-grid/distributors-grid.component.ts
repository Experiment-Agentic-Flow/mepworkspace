import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { delay, finalize, map, takeUntil, catchError } from 'rxjs/operators';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import {
  DistributorManagementFacade,
  DistributorManagementService,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import CustomStore from 'devextreme/data/custom_store';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
})
export class DistributorsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  private selectedRows = new BehaviorSubject<MyDistributor[]>([]);
  private unsubscribe = new Subject();
  showBusy = false;
  isVendorCodeVisible: boolean;

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade,
    private toastService: ToastService,
    private distributorManagementService: DistributorManagementService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    this.removeVendorCodeColumn();
    this.setupDatasource();
  }
  
  removeVendorCodeColumn(): void {
    if(!this.isVendorCodeVisible) {
      this.gridOptions.columns = this.gridOptions.columns
        .filter(column => column.dataField !== this.gridConfig.columnDefinitions.vendorCode.dataField);
    }
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };
    options.onSelectionChanged = (e: { selectedRowsData: MyDistributor[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.selectedRows.pipe(
          map((rows) => {
            if (rows.length > 0) {
              return this.translocoService.translateObject(
                `distributorManagement.distributorsGrid.${
                  rows[0].status === DistributorStatus.Submitted
                    ? 'disableDeleteTooltipOnSubmittedStatus'
                    : 'deleteTooltip'
                }`
              );
            } else {
              return this.translocoService.translateObject(
                'distributorManagement.distributorsGrid.disableDeleteTooltip'
              );
            }
          })
        ),
        disableItem$: this.selectedRows.pipe(
          map((rows) => {
            return rows.length === 0 || rows[0].status === DistributorStatus.Submitted;
          })
        ),
        itemClicked: (_) => this.onDeleteDistributorClicked(this.selectedRows.value[0].relationshipId)
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributor'),
        id: 'addDistributor',
        itemClicked: (e) => {
          this.router.navigate(['mydistributors/add']);
        },
      },
    ];

    this.stateService.isVendorCodeVisible$.subscribe((isVisible: boolean) => {
      options.editing.allowUpdating = isVisible;
      this.isVendorCodeVisible = isVisible;
    });
    options.scrolling.showScrollbar = 'onHover';

    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorManagement.noDistributorConnections.title'),
      message: this.translocoService.translateObject('distributorManagement.noDistributorConnections.message'),
    };

    options.remoteOperations = true;
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 100;

    return options;
  }

  private setupDatasource() {
    this.gridOptions.dataSource = new CustomStore({
      load: this.loadDistributors
    });
  }

  loadDistributors = (loadOptions): Promise<{ data: MyDistributor[], totalCount: number }> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : Math.floor(loadOptions['skip'] / loadOptions['take'] + 1);
    const pageSize = loadOptions['take'];

    this.distributorManagementFacade.loadMyDistributors(pageNumber, pageSize);

    return new Promise((resolve, reject) => {
      this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe))
        .subscribe((response) => {
          if(response) {
            resolve({data: response.items, totalCount: response.totalItems})
          }
        }
      ),
      (error) => {
        reject({data: [], totalCount: 0})
      }
    });
  };

  private onDeleteDistributorClicked(relationshipId: string) {
    this.showBusy = true;
    this.distributorManagementService.deleteDistributor(relationshipId).pipe(
      finalize(()=>{ this.showBusy = false; })
    ).subscribe(
      (_) => {
        this.distributorManagementFacade.distributorDeleted(relationshipId);
        this.toastService.success(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorSuccess')
        );
      },
      (_) => {
        this.mepGrid.dxGrid?.instance.clearSelection();
        this.toastService.error(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorFailure')
        );
      },
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
