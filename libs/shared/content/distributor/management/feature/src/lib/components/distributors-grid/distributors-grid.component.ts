import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject, combineLatest, of } from 'rxjs';
import { map, skip, take, takeUntil } from 'rxjs/operators';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import {
  RelationshipStatus,
  ErpVendorResponse,
  RelationshipResponse,
  ContactResponse,
} from '@hcworkspace/shared/content/distributor/management/model';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import CustomStore from 'devextreme/data/custom_store';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DISTRIBUTOR_MANAGEMENT_CONFIG, DistributorManagementConfig } from '../../tokens';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
  standalone: false,
})
export class DistributorsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  private selectedRows = new BehaviorSubject<RelationshipResponse[]>([]);
  private unsubscribe = new Subject<void>();
  showBusy = false;
  erpVendors: ErpVendorResponse[] = [];
  allContacts = [];
  displayEditDialog: boolean = false;
  isErpVendorVisible: boolean = false;
  private relationships: RelationshipResponse[] = [];
  isSendToERPEnabled$: Observable<boolean>;

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade,
    private toastService: ToastService,
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(DISTRIBUTOR_MANAGEMENT_CONFIG) private config: DistributorManagementConfig,
  ) {
    this.isSendToERPEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
  }

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };
    options.onSelectionChanged = (e: { selectedRowsData: RelationshipResponse[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
    options.toolbarOptions.visible = true;
    options.editing.allowUpdating = false;
    options.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.selectedRows.pipe(
          map((rows) => {
            if (rows.length > 0) {
              return this.translocoService.translateObject(
                `distributorManagement.distributorsGrid.${
                  rows[0].status === RelationshipStatus.Submitted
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
            return rows.length === 0 || rows[0].status === RelationshipStatus.Submitted;
          })
        ),
        itemClicked: (_) => this.onDeleteDistributorClicked(this.selectedRows.value[0].id),
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributor'),
        id: 'addDistributor',
        dataProductId: 'addSupplierButton',
        itemClicked: () => {
          this.router.navigate(['/mydistributors', 'add']);
        },
      },
    ];

    combineLatest([
      of(this.config.showRelationsAdditionalColumns),
      this.isSendToERPEnabled$,
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(async ([areVisible, isSendEnabled]) => {
        this.showBusy = true;
        this.isErpVendorVisible = areVisible && isSendEnabled;

        switch (true) {
          case areVisible && !isSendEnabled:
            await this.loadAllContacts();
            options.columns = options.columns.filter(
              (column) => column.dataField !== this.gridConfig.columnDefinitions.vendorCode.dataField
            );
            break;

          case areVisible && isSendEnabled:
            await this.loadAllContacts();
            await this.loadAllErpVendors();
            break;

          default:
            options.columns = options.columns.filter(
              (column) =>
                column.dataField !== this.gridConfig.columnDefinitions.emailAddresses.dataField &&
                column.dataField !== this.gridConfig.columnDefinitions.vendorCode.dataField &&
                column.dataField !== this.gridConfig.columnDefinitions.actions.dataField
            );
        }

        this.setupDatasource(options);
      });
    options.scrolling.showScrollbar = 'onHover';
    options.remoteOperations = true;
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 100;

    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorManagement.noDistributorConnections.title'),
      message: this.translocoService.translateObject('distributorManagement.noDistributorConnections.message'),
    };

    return options;
  }

  private setupDatasource(options) {
    this.relationships = [];
    options.dataSource = new CustomStore({
      load: this.loadData,
    });
  }

  loadData = (loadOptions): Promise<{ data: RelationshipResponse[]; totalCount: number }> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : Math.floor(loadOptions['skip'] / loadOptions['take'] + 1);
    const pageSize = loadOptions['take'];

    this.distributorManagementFacade.loadRelationships(pageNumber, pageSize);
    this.distributorManagementFacade.isLoadedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
      this.showBusy = false;
      this.toastService.error(
        this.translocoService.translateObject('distributorManagement.distributorsGrid.loadDistributorsFailure'),
        'toastError',
        4000
      );
      return;
    });

    return new Promise((resolve) => {
      this.distributorManagementFacade.relationships$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if (response && response.items && response.totalPages >= 0) {
          response.items.forEach((item) => {
            let contactsOfRelationship = this.allContacts?.find((x) => x.relationshipId === item.id);
            const newItem = {
              ...item,
              contacts: contactsOfRelationship?.contacts ?? [],
            };
            this.relationships.push(newItem);
          });
          resolve({
            data: this.relationships,
            totalCount: response.totalItems === 0 ? this.relationships.length : response.totalItems,
          });
          this.showBusy = false;
        }
      });
    });
  };

  async loadAllErpVendors() {
    let erpVendors: ErpVendorResponse[] = [];

    const response = await this.loadErpVendorsByPage();
    erpVendors = [...response.erpVendors];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadErpVendorsByPage(index);
      erpVendors = erpVendors.concat(nextPageResponse.erpVendors);
    }

    this.erpVendors = erpVendors;
  }

  async loadErpVendorsByPage(
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ erpVendors: ErpVendorResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.distributorManagementFacade.loadErpVendors(pageNumber, pageSize);
      this.distributorManagementFacade.erpVendors$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if (response && response.items) {
          resolve({ erpVendors: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  async loadAllContacts() {
    let contacts: ContactResponse[] = [];

    const response = await this.loadContactsByPage();
    contacts = [...response.contacts];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadContactsByPage(index);
      contacts = contacts.concat(nextPageResponse.contacts);
    }

    this.allContacts = this.groupContactsByRelationshipId(contacts);
  }

  async loadContactsByPage(pageNumber = 1): Promise<{ contacts: ContactResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.distributorManagementFacade.loadContacts(pageNumber, 100);

      this.distributorManagementFacade.isLoadContactsFailure$.pipe(take(1)).subscribe((_) => {
        this.toastService.error(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.loadContactsFailure')
        );
        resolve({ contacts: [], totalPages: 0 });
      });

      this.distributorManagementFacade.contacts$.pipe(skip(1)).subscribe((response) => {
        switch (true) {
          case response !== undefined && response?.items?.length > 0:
            resolve({ contacts: response.items, totalPages: response.totalPages });
            break;

          case response === null:
            resolve({ contacts: [], totalPages: 0 });
            break;
        }
      });
    });
  }

  private groupContactsByRelationshipId(contacts) {
    const groupedContacts = [];

    contacts.forEach((contact) => {
      const { id, relationshipId, email } = contact;

      const existingGroup = groupedContacts.find((group) => group.relationshipId === relationshipId);

      if (existingGroup) {
        existingGroup.contacts.push({ id, email });
      } else {
        groupedContacts.push({
          relationshipId,
          contacts: [{ id, email }],
        });
      }
    });

    return groupedContacts;
  }

  private onDeleteDistributorClicked(relationshipId: string) {
    this.showBusy = true;
    this.distributorManagementFacade.deleteRelationship(relationshipId);

    this.distributorManagementFacade.isDeletedRelationshipSuccess$.pipe(take(1)).subscribe((_) => {
      this.mepGrid.dxGrid.instance
        .getDataSource()
        .reload()
        .then(() => {
          this.showBusy = false;
          this.toastService.success(
            this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorSuccess')
          );
        });
    });

    this.distributorManagementFacade.isDeletedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
      this.showBusy = false;
      this.mepGrid.dxGrid?.instance.clearSelection();
      this.toastService.error(
        this.translocoService.translateObject('distributorManagement.distributorsGrid.deleteDistributorFailure')
      );
    });
  }

  onEditCompleted() {
    this.showBusy = true;
    this.loadAllContacts().then((_) => {
      this.mepGrid.dxGrid.instance.getDataSource().reload();
    });
  }

  onCloseEditDialog() {
    this.displayEditDialog = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
