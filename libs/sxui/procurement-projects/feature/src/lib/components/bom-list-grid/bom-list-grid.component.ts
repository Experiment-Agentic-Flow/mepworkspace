import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { CreateBomComponent } from './../create-bom/create-bom.component';
import {
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultLabelToolbarItem,
  defaultLinkWithImageToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Component, ComponentRef, Input, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import {
  ContentProcurementSignalrReceiverService,
  SxuiProjectsFacade,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { createSelectionOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';

import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { BomLineResponse, BomModel, OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { StateService } from '../../application-services/state.service';
import { NavigationStart, Router } from '@angular/router';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Url } from '../../assets/constants/create-bom-constants';

@Component({
  selector: 'mep-sxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
  standalone: false,
})
export class BomListGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('dividerLine', { static: true }) dividerLine: TemplateRef<any>;
  @ViewChild('count', { static: true }) count: TemplateRef<any>;
  @ViewChild('moreActionsMenu', { static: true }) moreActionsMenu: TemplateRef<any>;

  @Input() defaultConfiguration = true;
  @Input() isMyBomsPage: boolean = false;
  gridOptions: MEPGridOptions;
  isLoading: boolean;
  isBomImportLoading: boolean;
  selectedBom: BomModel;
  readonly bomListGridTranslationKey = 'procurementProjects.projectDetails.bomListGrid';
  selectedProjectId: string;
  readonly unsubscribe$ = new Subject<void>();
  totalBoms: number = 0;
  spinnerText: string;
  displayDeleteDialog: boolean = false;
  deleteBomDialogProperties: any = {};
  selectedRows$ = new BehaviorSubject<any[]>([]);
  displayCombineBomsDialog = false;

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private dialog: DialogService,
    private dialogService: MepDialogService,
    private stateService: StateService,
    public projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private router: Router,
    private signalRService: ContentProcurementSignalrReceiverService,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupDatasource();
    this.setupToolbarOptions();

    this.router.url === Url.bomList
      ? this.ordersFacade.addNewBreadcrumb({
          id: 'bomList',
          name: this.translocoService.translateObject('procurementProjects.bomList'),
          path: Url.bomList,
        })
      : this.ordersFacade.setOrdersBreadcrumbs([
          {
            id: 'myBoms',
            name: this.translocoService.translateObject('procurementProjects.myBoms'),
            path: Url.myBoms,
          },
        ]);

    if (!this.defaultConfiguration) {
      this.router.events.pipe(takeUntil(this.unsubscribe$)).subscribe((event) => {
        if (event instanceof NavigationStart) {
          //when navigating away from bom list page and we are not in default configuration (so we are in the project details page)
          //we need to unsubscribe from the bom lines observable to avoid clearing the grid when navigating away to project boms or my boms
          this.unsubscribe$.next();
        }
      });
    }

    this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      this.selectedProjectId = selectedProjectId;
    });

    this.projectsFacade.isDeleteBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (!this.displayCombineBomsDialog) {
        let selectedRow = this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0];
        this.mepGrid.dxGrid.instance.deleteRow(this.mepGrid.dxGrid.instance.getRowIndexByKey(selectedRow));
        this.mepGrid.dxGrid.instance.clearSelection();
        this.isLoading = false;
        this.toastService.success(
          this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBOMSuccessMessage`)
        );
      }
    });

    this.projectsFacade.isDeleteBomFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.error(this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBOMFailed`));

      this.isLoading = false;
    });

    this.projectsFacade.bomImportStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((isBomImportStarted) => {
      if (isBomImportStarted) {
        this.projectsFacade.startBomImport(false);
        this.handleCreateBomSignalREvents();
      }
    });
  }

  closePopUp() {
    this.displayDeleteDialog = false;
    this.deleteBomDialogProperties = {};
  }

  onSubmit() {
    if (this.deleteBomDialogProperties.isBomDeleteAllowed) {
      this.closePopUp();
      this.projectsFacade.deleteBom(this.selectedBom.id);
      this.isLoading = true;
    } else {
      this.closePopUp();
      this.navigateToBOM(this.selectedBom.id);
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.isMyBomsPage);
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.pager.visible = this.defaultConfiguration;
    this.gridOptions.noDataText = `${this.translocoService.translate(`${this.bomListGridTranslationKey}.noData`)}`;

    if (this.defaultConfiguration) {
      this.gridOptions.loadPanel = { enabled: false };
    }

    if (!this.isMyBomsPage && this.defaultConfiguration) {
      this.gridOptions.selection = createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always',
        allowSelectAll: true,
      });
    }

    //event handlers
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }

  setupDatasource(): void {
    this.isLoading = true;
    this.sxuiProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      if (response === undefined || response.items.length === 0) {
        this.gridOptions.dataSource = [];
        this.isLoading = false;
      } else {
        this.gridOptions.dataSource = [...(this.gridOptions.dataSource as []), ...response?.items];
        this.totalBoms = response?.totalItems;

        if (response.pageNumber === response.totalPages) {
          this.isLoading = false;
        }
      }
    });
  }

  setupToolbarOptions(): void {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteBom',
        visible: this.defaultConfiguration,
        disableItem$: this.selectedRows$.pipe(map((rows) => !rows.length || rows.length > 1)),
        itemClicked: () => this.checkBomAssociationWithOrders(),
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.length === 0
                  ? `${this.bomListGridTranslationKey}.deleteBomSelectRow`
                  : rows.length === 1
                    ? `${this.bomListGridTranslationKey}.deleteBomTooltipText`
                    : `${this.bomListGridTranslationKey}.deleteBomSelectOnlyOne`
              )
            )
          ),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'moreActionsMenu',
        htmlTemplateRef: this.moreActionsMenu,
        visible: this.defaultConfiguration && !this.isMyBomsPage,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'createNewBom',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translate(`${this.bomListGridTranslationKey}.createNewBom`),
        hideItem$: this.stateService.isCreateBomEnabled$.pipe(map((isEnabled) => !isEnabled)),
        itemClicked: () => {
          this.onCreateNewBomClicked();
        },
      },
      {
        ...defaultLabelToolbarItem,
        id: 'bomGridTitle',
        text: this.translocoService.translate('procurementProjects.boms'),
        location: 'before',
        visible: !this.defaultConfiguration,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'dividerLine',
        location: 'after',
        htmlTemplateRef: this.dividerLine,
        visible: !this.defaultConfiguration,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'count',
        location: 'after',
        htmlTemplateRef: this.count,
        visible: !this.defaultConfiguration,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'dividerLine',
        location: 'after',
        htmlTemplateRef: this.dividerLine,
        visible: !this.defaultConfiguration,
      },
      {
        ...defaultLinkWithImageToolbarItem,
        id: 'showAllBoms',
        location: 'after',
        imageSrc: 'assets/icons/show-all.svg',
        text: this.translocoService.translate(`${this.bomListGridTranslationKey}.showAll`),
        visible: !this.defaultConfiguration,
        url: '/bomlist',
        itemClicked: () => {
          let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
          let previousRoute = { route: route };

          sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
        },
      } as MEPToolbarItem,
    ];
  }

  checkBomAssociationWithOrders(): void {
    this.loadAllBomLines(this.selectedBom?.id)
      .then((bomLines) => {
        const nonDeletableStatuses = [
          OrderStatusEnum.Submitted,
          OrderStatusEnum.Ordered,
          OrderStatusEnum.ChangesPending,
          OrderStatusEnum.Resubmitted,
        ];
        const deletableSatuses = [OrderStatusEnum.Declined, OrderStatusEnum.Draft];

        const hasNonDeletableOrders =
          bomLines.length && bomLines?.some((item) => this.hasOrderWithStatus(nonDeletableStatuses, item?.orderLines));
        const hasDeletableOrders =
          bomLines.length && bomLines?.some((item) => this.hasOrderWithStatus(deletableSatuses, item?.orderLines));
        const hasNoAssociatedOrders = !bomLines.some((item) => item.orderLines.length > 0);

        switch (true) {
          case hasNonDeletableOrders:
            this.deleteBomDialogProperties = {
              title: this.translocoService.translate(`${this.bomListGridTranslationKey}.cannotDeleteBOMTitle`),
              isBomDeleteAllowed: false,
              message: this.translocoService.translate(`${this.bomListGridTranslationKey}.cannotDeleteBom`, {
                bomName: this.selectedBom.name,
              }),
              buttonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.goToBom`),
              secondaryButtonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.close`),
              isMainButtonRed: false,
            };
            this.displayDeleteDialog = true;
            break;

          case hasDeletableOrders:
            this.deleteBomDialogProperties = {
              title: this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomTitle`),
              isBomDeleteAllowed: true,
              message: this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBom&LinkedMessage`, {
                bomName: this.selectedBom.name,
              }),
              buttonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.yesDelete`),
              secondaryButtonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.noCancel`),
              isMainButtonRed: true,
            };
            this.displayDeleteDialog = true;
            break;

          case hasNoAssociatedOrders:
            this.deleteBomDialogProperties = {
              title: this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomTitle`),
              isBomDeleteAllowed: true,
              message: this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomPermanently`, {
                bomName: this.selectedBom.name,
              }),
              buttonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.yesDelete`),
              secondaryButtonTitle: this.translocoService.translate(`${this.bomListGridTranslationKey}.noCancel`),
              isMainButtonRed: true,
            };
            this.displayDeleteDialog = true;
            break;
        }
      })
      .finally(() => (this.isLoading = false));
  }

  async loadAllBomLines(bomId: string): Promise<BomLineResponse[]> {
    this.isLoading = true;

    let bomLines: BomLineResponse[] = [];

    const response = await this.loadBomLinesByBomId(bomId);
    bomLines = [...response.bomLines];

    for (let index = 2; index <= response.totalPages; index++) {
      this.isLoading = true;
      const nextPageResponse = await this.loadBomLinesByBomId(bomId, index);
      bomLines = bomLines.concat(nextPageResponse.bomLines);
    }
    return bomLines;
  }

  async loadBomLinesByBomId(
    bomId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ bomLines: BomLineResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBomLines(bomId, pageNumber, pageSize);

      this.projectsFacade.bomLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response === null) {
          resolve({ bomLines: [], totalPages: 0 });
        }

        if (response && response.items) {
          resolve({ bomLines: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  onCreateNewBomClicked(): void {
    this.dialog.open(CreateBomComponent, { closeButton: false, enableClose: false }) as DialogRef<
      any,
      any,
      ComponentRef<CreateBomComponent>
    >;
  }

  onSelectionChanged = (event) => {
    this.selectedRows$.next(event.selectedRowsData || []);
    this.selectedBom = event.selectedRowsData[0];
  };

  private hasOrderWithStatus(statusList: OrderStatusEnum[], orderLines: OrderLineModel[]): boolean {
    return orderLines.some((item) => statusList.includes(item.status));
  }

  private handleCreateBomSignalREvents(): void {
    this.isBomImportLoading = true;

    this.spinnerText = this.translocoService.translate(`${this.bomListGridTranslationKey}.preparingBomTable`, {
      count: 0,
    });

    this.signalRService.createBomProgressUpdated$.pipe(takeUntil(this.unsubscribe$)).subscribe((progress) => {
      if (progress) {
        this.spinnerText = this.translocoService.translate(`${this.bomListGridTranslationKey}.preparingBomTable`, {
          count: progress,
        });
      }
    });

    this.signalRService.createBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((bomId) => {
      if (bomId) {
        this.signalRService.createBomRequest.next(undefined);
        this.signalRService.createBomSuccessSubject.next(undefined);

        this.isBomImportLoading = false;

        this.toastService.success(
          `${this.translocoService.translate('procurementProjects.createBomDialog.uploadComplete')}`
        );
        this.navigateToBOM(bomId);
      }
    });

    this.signalRService.createBomFailed$.pipe(takeUntil(this.unsubscribe$)).subscribe((reason) => {
      if (reason) {
        this.signalRService.createBomRequest.next(undefined);
        this.signalRService.createBomFailedSubject.next(undefined);

        this.isBomImportLoading = false;
        this.toastService.error(
          `${this.translocoService.translate('procurementProjects.createBomDialog.processError')}`
        );
      }
    });
  }

  private navigateToBOM(id: string) {
    this.router.navigate([`/bom/${id}`]);
  }

  combineBtnClick() {
    const selectedBomsLength = this.selectedRows$.value.length;

    switch (true) {
      case selectedBomsLength < 2:
        this.toastService.warning(
          `${this.translocoService.translate('procurementProjects.combineBomsDialog.insufficientSelection')}`
        );
        break;

      case selectedBomsLength > 25:
        this.toastService.warning(
          `${this.translocoService.translate('procurementProjects.combineBomsDialog.maximumSelection')}`
        );
        break;

      default:
        this.displayCombineBomsDialog = true;
        this.projectsFacade.selectedBoms(this.selectedRows$.value);
    }
  }

  onCloseCombineBomsDialogPopup() {
    this.displayCombineBomsDialog = false;
  }

  onCombineCompleted(bomId: string) {
    this.mepGrid.dxGrid?.instance.deselectAll();
    this.router.navigate([`/bom/${bomId}`]);
  }

  ngOnDestroy(): void {
    this.dialog.closeAll();
    this.unsubscribe$.next();
  }
}
