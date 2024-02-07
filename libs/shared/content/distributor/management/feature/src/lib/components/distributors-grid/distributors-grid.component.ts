import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { RelationshipStatus, ErpVendorResponse, RelationshipResponse, SummaryView, ContactResponse } from '@hcworkspace/shared/content/distributor/management/model';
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
  private selectedRows = new BehaviorSubject<RelationshipResponse[]>([]);
  private unsubscribe = new Subject<void>();
  showBusy = false;
  erpVendors: ErpVendorResponse[] = [];
  allContacts = [];
  displayEditDialog: boolean = false;
  isErpVendorVisible: boolean = false;

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade,
    private toastService: ToastService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    this.setupDatasource();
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
        itemClicked: (_) => this.onDeleteDistributorClicked(this.selectedRows.value[0].id)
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

    combineLatest([this.stateService.showAdditionalColumns$, this.stateService.isSendToERPEnabled$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isVisible, isSendEnabled]) => {
        this.isErpVendorVisible = isVisible && isSendEnabled;

        switch(true) {
          case isVisible && !isSendEnabled:
            options.columns = options.columns.filter(column => column.dataField !== this.gridConfig.columnDefinitions.vendorCode.dataField);
            break;

          case !isVisible && !isSendEnabled:
            options.columns = options.columns.filter(column =>
              column.dataField !== this.gridConfig.columnDefinitions.emailAddresses.dataField &&
              column.dataField !== this.gridConfig.columnDefinitions.vendorCode.dataField &&
              column.dataField !== this.gridConfig.columnDefinitions.actions.dataField);
        }
    });
    options.scrolling.showScrollbar = 'onHover';
    options.remoteOperations = true;
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 100;

    return options;
  }

  private setupDatasource() {
    this.gridOptions.dataSource = new CustomStore({
      load: this.loadData
    });
  }

  loadData = (loadOptions): Promise<{ data: RelationshipResponse[], totalCount: number }> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : Math.floor(loadOptions['skip'] / loadOptions['take'] + 1);
    const pageSize = loadOptions['take'];

    this.showBusy = true;

    combineLatest([this.stateService.showAdditionalColumns$, this.stateService.isSendToERPEnabled$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(async ([isVisible, isSendEnabled]) => {
        switch(true) {
          case isVisible && !isSendEnabled:
            await this.loadAllContacts();
            this.loadRelationships(pageNumber, pageSize);
            break;

          case isVisible && isSendEnabled:
            await this.loadAllContacts();
            await this.loadAllErpVendors();
            this.loadRelationships(pageNumber, pageSize);
            break;

          default:
            this.loadRelationships(pageNumber, pageSize);
            break;
        }
    });

    return new Promise((resolve, reject) => {
      let relationships: RelationshipResponse[] = [];

      this.distributorManagementFacade.relationships$.pipe(takeUntil(this.unsubscribe))
        .subscribe((response) => {
          if(response && response.items && response.totalPages) {
            response.items.forEach((item) => {
              let contactsOfRelationship = this.allContacts?.find((x) => x.relationshipId === item.id);
              const newItem = {
                ...item,
                contacts: contactsOfRelationship?.contacts ?? []
              }
              relationships.push(newItem);
            });

            this.showBusy = false;
            resolve({data: relationships, totalCount: response.totalItems})
          }
        }
      ),
      (error) => {
        this.showBusy = false;
        reject({data: [], totalCount: 0});
      }
    });
  };

  loadRelationships(pageNumber: number, pageSize: number) {
    this.distributorManagementFacade.loadRelationships(pageNumber, pageSize);
    this.distributorManagementFacade.isLoadedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
      this.showBusy = false;
      this.gridOptions.noDataInfoGraphic = {
        imageSrc: 'assets/estimation/images/sad-faces.svg',
        title: this.translocoService.translateObject('distributorManagement.noDistributorConnections.title'),
        message: this.translocoService.translateObject('distributorManagement.noDistributorConnections.message'),
      };
      this.toastService.error(this.translocoService.translateObject('distributorManagement.distributorsGrid.loadDistributorsFailure'));
      return;
    });
  }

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

  async loadErpVendorsByPage(pageNumber = 1, pageSize = 100): Promise<{ erpVendors: ErpVendorResponse[]; totalPages: number }> {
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

    for(let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadContactsByPage(index);
      contacts = contacts.concat(nextPageResponse.contacts);
    }

    this.allContacts = this.groupContactsByRelationshipId(contacts);
  }

  async loadContactsByPage(pageNumber = 1): Promise<{ contacts: ContactResponse[], totalPages: number }> {
    return new Promise((resolve, reject) => {
      this.distributorManagementFacade.loadContacts(pageNumber, 100);

      this.distributorManagementFacade.isLoadContactsFailure$.pipe(take(1)).subscribe((_) => {
        this.showBusy = false;
        this.toastService.error(this.translocoService.translateObject('distributorManagement.distributorsGrid.loadContactsFailure'));
        reject({data: [], totalCount: 0});
      });

      this.distributorManagementFacade.contacts$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if(response && response.items) {
          resolve({ contacts: response.items, totalPages: response.totalPages });
        }
      }),
      (error) => {
        reject({data: [], totalCount: 0});
      }
    });
  }

  private groupContactsByRelationshipId(contacts) {
    const groupedContacts = [];

    contacts.forEach((contact) => {
      const { id, relationshipId, email } = contact;

      const existingGroup = groupedContacts.find(group => group.relationshipId === relationshipId);

      if (existingGroup) {
        existingGroup.contacts.push({ id, email });
      } else {
        groupedContacts.push({
          relationshipId,
          contacts: [{ id, email }]
        });
      }
    });

    return groupedContacts;
  }

  private onDeleteDistributorClicked(relationshipId: string) {
    this.showBusy = true;
    this.distributorManagementFacade.deleteRelationship(relationshipId);

    this.distributorManagementFacade.isDeletedRelationshipSuccess$.pipe(take(1)).subscribe((_) => {
      this.mepGrid.dxGrid.instance.getDataSource().reload().then(() => {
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
    this.mepGrid.dxGrid.instance.getDataSource().reload();
  }

  onCloseEditDialog() {
    this.displayEditDialog = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
