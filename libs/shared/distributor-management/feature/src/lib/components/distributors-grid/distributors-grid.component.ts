import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
})
export class DistributorsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  hasDistributors = false;
  private selectedRows = new BehaviorSubject<Distributor[]>([]);
  private unsubscribe = new Subject();

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.distributorManagementFacade.loadMyDistributors();
    this.gridOptions = this.setupGridOptions();
    this.setupDatasource();
    this.setupDeleteDistributorStream();
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.onSelectionChanged = (e: { selectedRowsData: Distributor[] }) => {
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
        itemClicked: (_) => {
          this.distributorManagementFacade.deleteDistributor(this.selectedRows.value[0].distributorId);
        },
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

    options.editing.allowUpdating = false;
    options.scrolling.showScrollbar = 'onHover';

    options.placeHolderInfographic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorManagement.noDistributorConnections.title'),
      message: this.translocoService.translateObject('distributorManagement.noDistributorConnections.message'),
    };

    return options;
  }

  private setupDatasource() {
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
      this.hasDistributors = myDistributors?.length > 0;
    });
  }

  private setupDeleteDistributorStream() {
    this.distributorManagementFacade.isDeleteDistributorSuccess$
      .pipe(
        filter((success) => success),
        takeUntil(this.unsubscribe)
      )
      .subscribe((_) => {
        this.toastService.success(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorSuccess')
        );
      });

    this.distributorManagementFacade.isDeleteDistributorFailed$
      .pipe(
        filter((failed) => failed),
        takeUntil(this.unsubscribe)
      )
      .subscribe((_) => {
        //HON-11722 as per task on failing need to refresh grid
        //As we using mock data clearing selection of grid instead of reloading
        this.mepGrid.dxGrid?.instance.clearSelection();
        this.toastService.error(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorFailure')
        );
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
