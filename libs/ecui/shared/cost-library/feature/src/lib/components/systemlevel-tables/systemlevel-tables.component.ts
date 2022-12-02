import { Component, OnInit, Input, ViewChild, ElementRef, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeDto, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import {
  BsConfirmModalComponent,
  ConfirmModalData,
  BsSimpleModalComponent,
  DropdownItem,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  BaseModalData,
  MoreKeys,
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

enum WbsMoreKeys {
  statusOnline = 'Enable WBS Table Sharing',
  statusOffline = 'Disable WBS Table Sharing',
  deleteWbsType = 'delete',
}

@Component({
  selector: 'twineworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss', '../cost-libraries/viewcostlibraries/viewcostlibraries.component.scss'],
})
export class SystemlevelTablesComponent implements OnInit, OnDestroy {
  // Also used as snackbar id
  static readonly constRouter = 'WBS Type';
  private myScrollContainer: ElementRef;

  @ViewChild('scroll') set setScrollContainer(value: ElementRef) {
    if (value) {
      this.myScrollContainer = value;
    }
  }
  @ViewChild('wbsTypeDeleteConfirmModal') wbsTypeDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsTypeCantDeleteModal') wbsTypeCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal') wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;
  @Output() wbsTypeDeleted = new EventEmitter<{ showLoader: boolean }>();
  /*
  nomenclature = {
    title: 'SYSTEM-LEVEL TABLES',
    systemWbses: null
  };
  */
  //@Input() NomenTitle: string;
  menuItems: DropdownItem[] = [];
  wbsType: WbsTypeDto;
  moreMenuItems: DropdownItem[] = [];
  getElementText = this.translation.translate;
  libraryTypes: LibraryType[] = [
    {
      type: 'cost',
      name: 'libraries.systemLevelTables.tableName.costTypes',
      status: true,
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.costTypeTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/costtypetable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: false,
        },
      ],
    },
    {
      type: 'wbsType',
      status: true,
      name: 'libraries.systemLevelTables.tableName.wbsTable',
      translationNeeded: true,
      elements: [],
    },
    {
      type: 'units',
      status: true,
      name: 'libraries.systemLevelTables.tableName.units',
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.unitsTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/units/unitstable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: false,
        },
      ],
    },
    {
      type: 'formulas',
      status: true,
      name: 'libraries.systemLevelTables.tableName.formulas',
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.formulasTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/formulas/formulastable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: false,
        },
      ],
    },
    {
      type: 'keyQuantityTypes',
      status: true,
      name: 'libraries.systemLevelTables.tableName.keyQuantityTypes',
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.keyQuantityTypeTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/keyquantitytypetable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: false,
        },
      ],
    },
  ];

  // TODO: TODO: Modify this when these libraries are in scope
  notInScopeLibraryTypes = [
    { type: 'labor', status: true, name: 'Labor Definition and Rates' },
    { type: 'equipment', status: true, name: 'Equipment Definition and Rates' },
    { type: 'markup', status: true, name: 'Markups,Taxes and Bonds' },
    { type: 'subcontractor', status: true, name: 'Subs and Suppliers Rates' },
  ];
  //systemWbses: any;
  //wbs: any;
  deleteWbsTypeDto: WbsTypeDto;
  loading = false;
  private unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryService: CostLibraryService,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService,
    private licenseFacade: LicenseFacade,
  ) {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
          }
        });
      });
    }
  }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe((data) => {
      if (data) {
        const libraryType = this.libraryTypes.find((element) => element.type === 'wbsType');
        if (libraryType) {
          const elements: LibraryElement[] = [];
          // Include system WBSes only
          data
            .filter((wt) => wt.wbsTypeClient === WbsTypeClients.system)
            .forEach((wbsType) => {
              elements.push({
                id: wbsType.id,
                name: wbsType.name,
                createdBy: wbsType.createdBy,
                lastModified: wbsType.lastModified ? wbsType.lastModified.toString() : '',
                action: 'newPage',
                isOnline: wbsType.isOnline,
                route: `/wbs/${wbsType.rootWorkBreakDownTypeId}`,
                focused: false,
                translationNeeded: false,
                isDefault: wbsType.isDefault,
              });
            });

          libraryType.elements = elements;
        }
      }

      if (this.loading) {
        if (this.route.snapshot.url.last() != undefined && this.route.snapshot.url.last().path === 'wbsType') {
          setTimeout(() => {
            this.resetToSelectedWbs();
          }, 0);
        }

        this.loading = false;
      }
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        this.wbsTypeDeleted.emit({ showLoader: false });
        this.showSnackbar(
          this.translation.translate('libraries.systemLevelTables.snackBar.successfullyDeleted'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }

      this.systemWbsesFacade.clearDeletedWbsType();
    });

    this.systemWbsesFacade.loadAllSystemWbses();
    this.loading = true;

    /*
    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_Formulas'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_LaborDefinitionAndRates'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_EquipmentDefinitionAndRates'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_MarkupsTaxesAndBonds'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);
    */

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadCreationMenu();
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadCreationMenu();
        this.loadMoreMenu();
      });

    if (this.route.snapshot.url.last() != undefined) {
      const path = this.route.snapshot.url.last().path;
      const ltype = this.libraryTypes.find((lt) => lt.type === path);
      ltype.status = false;

      if (this.myScrollContainer) {
        const containerElement = this.myScrollContainer.nativeElement;

        if (containerElement) {
          containerElement.focus();
        }
      }

      if (ltype.type !== 'wbsType') {
        setTimeout(() => {
          const element = document.getElementById(ltype.type);

          if (element) {
            element.focus();
          }
        }, 0);
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  clickLaborDatabases() {
     this.router.navigate(['labor/databases']);
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    const onlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.enableSharing')
    );
    onlineItem.key = WbsMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    const offlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.disableSharing')
    );
    offlineItem.key = WbsMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    const deleteItem = new DropdownItem(this.translation.translate('delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  loadCreationMenu() {
    this.menuItems.clear();

    const item = new DropdownItem(this.translation.translate('libraries.systemLevelTables.tableName.wbsTable'));
    item.action = () => {
      //this.systemWbsesFacade.clearSelectedWbsTypes();
      this.router.navigate([`/wbs/create`]);
    };
    this.menuItems.push(item);
  }

  resetToSelectedWbs() {
    const path = this.route.snapshot.url.last().path;
    const ltype = this.libraryTypes.find((lt) => lt.type === path);

    if (this.myScrollContainer && this.myScrollContainer.nativeElement) {
      this.myScrollContainer.nativeElement.focus();
    }

    if (ltype.type === 'wbsType') {
      if (ltype.elements && ltype.elements.length > 0) {
        this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedWbsTypes) => {
          if (selectedWbsTypes && selectedWbsTypes.length > 0) {
            const wbsType = selectedWbsTypes.find((wt) => !wt.parentWorkBreakDownTypeId); // get top of wbs hierarchy

            if (wbsType) {
              const element = document.getElementById('wbsType' + wbsType.id);

              if (element) {
                element.focus();
              }
            }
          }
        });
      }
    }
  }

  getMoreItems(wbsT: WbsTypeDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (wbsT.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === WbsMoreKeys.statusOffline);
      available.push(offline);
    } else {
      const online = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === WbsMoreKeys.statusOnline);
      available.push(online);
    }

    const deleteItem = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === MoreKeys.Delete);
    available.push(deleteItem);

    return available;
  }

  moreClicked(key: string, wbsType: WbsTypeDto) {
    if (key === WbsMoreKeys.statusOnline || key === WbsMoreKeys.statusOffline) {
      const newValue = key === WbsMoreKeys.statusOnline;
      this.changeWbsTypeOnlineStatus(wbsType, newValue);
    }

    if (key === WbsMoreKeys.deleteWbsType && !wbsType.isDefault) {
      this.checkWbsTypeIsInUse(wbsType);
    } else if (key === WbsMoreKeys.deleteWbsType && wbsType.isDefault) {
      this.showCantDeleteDefaultWbsTypeModal();
    }
  }

  changeOnlineSettings(wbsType: WbsTypeDto, newValue: boolean) {
    const patch = new JsonPatch();
    patch.replace('isOnline', newValue);

    this.systemWbsesFacade.updateWbsType(wbsType.id, patch);
    // deal with success or failure on update
    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(
      (result) => {
        // the getUpdated$ fires with null result sometimes, so check for non-null and be sure this firing is the data we want
        if (result && result.id === wbsType.id) wbsType.isOnline = newValue;

        if (wbsType.isOnline) {
          this.showSnackbar(
            this.translation.translate('libraries.systemLevelTables.snackBar.successfullySetToOnline'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success
          );
        }
        if (!wbsType.isOnline) {
          this.showSnackbar(
            this.translation.translate('libraries.systemLevelTables.snackBar.successfullySetToOffline'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success
          );
        }
      },
      (error) => {
        // TODO: handle errors - show snackbar?
        console.log('Error updating Online: ' + error);
      }
    );
  }

  changeWbsTypeOnlineStatus(wbsType: WbsTypeDto, newValue: boolean) {
    if (!newValue) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(wbsType.id).subscribe(
        (result) => {
          if (result) {
            this.showCantChangeOnlineModal();
          } else {
            this.changeOnlineSettings(wbsType, newValue);
          }
        },
        (error) => {
          if (error) {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.updatingOnline'),
              SnackbarEntryActionType.None,
              SnackbarEntryMessageType.Error
            );
          }
        }
      );
    } else {
      this.changeOnlineSettings(wbsType, newValue);
    }
  }

  //To display popup
  showDeletePopup(wbsType: WbsTypeDto) {
    this.deleteWbsTypeDto = wbsType;
    this.showDeleteConfirmModalData();
  }

  confirmOk() {
    if (this.deleteWbsTypeDto) {
      this.wbsTypeDeleted.emit({ showLoader: true });
      this.systemWbsesFacade.deleteWbsType(this.deleteWbsTypeDto.id);
    }
  }

  checkWbsTypeIsInUse(wbsType: WbsTypeDto) {
    this.costLibraryService.checkWbsTypeIsInUse(wbsType.id).subscribe((inUse) => {
      if (inUse) {
        this.showCantDeleteModal();
      } else {
        this.showDeletePopup(wbsType);
      }
    },
    (error) => {
      // handle errors - show snackbar
      if(error)
      this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.delete'), SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);
    });
  }

  confirmCancel() {
    this.deleteWbsTypeDto = undefined;
  }

  showOkModal(modal: BsSimpleModalComponent, titleKey: string, paragraphKey:  string) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate("libraries.systemLevelTables.modalPopup." + titleKey);
      data.paragraphs = [this.translation.translate("libraries.systemLevelTables.modalPopup." + paragraphKey)];

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }


  showCantDeleteModal() {
    this.showOkModal(this.wbsTypeCantDeleteModal, "cantDeleteWbsTitle", "cantDeleteWbsDescription");
    // if (this.wbsTypeCantDeleteModal) {
    //   const data = new BaseModalData();
    //   data.modalClass = 'modal-lg';
    //   data.width = '560px';

    //   data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteWbsTitle');
    //   data.paragraphs = [this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteWbsDescription')];

    //   data.okText = this.translation.translate('ok');

    //   this.wbsTypeCantDeleteModal.init(data);
    //   this.wbsTypeCantDeleteModal.show();
    // }
  }

  showCantDeleteDefaultWbsTypeModal() {
    this.showOkModal(this.wbsTypeCantDeleteModal, "cantDeleteDefaultWbsTypeTitle", "cantDeleteDefaultWbsTypeDescription");
    // if (this.wbsTypeCantDeleteModal) {
    //   const data = new BaseModalData();
    //   data.modalClass = 'modal-lg';
    //   data.width = '560px';

    //   data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteDefaultWbsTypeTitle');
    //   data.paragraphs = [
    //     this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteDefaultWbsTypeDescription'),
    //   ];

    //   data.okText = this.translation.translate('ok');

    //   this.wbsTypeCantDeleteModal.init(data);
    //   this.wbsTypeCantDeleteModal.show();
    //}
  }

  showCantChangeOnlineModal() {
    this.showOkModal(this.wbsTypeCantChangeOnlineModal, "cantChangeWbsOfflineTitle", "cantChangeWbsOfflineDescription");
    // if (this.wbsTypeCantChangeOnlineModal) {
    //   const data = new BaseModalData();
    //   data.modalClass = 'modal-lg';
    //   data.width = '560px';

    //   data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineTitle');
    //   data.paragraphs = [
    //     this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineDescription'),
    //   ];

    //   data.okText = this.translation.translate('ok');

    //   this.wbsTypeCantChangeOnlineModal.init(data);
    //   this.wbsTypeCantChangeOnlineModal.show();
    // }
  }

  navigateToTable(table: any, type: string) {
    if (type === 'wbsType') {
      const splitRoute = table.route.split('/');
      const selectedId = splitRoute[3];

      //this.systemWbsesFacade.clearSelectedWbsTypes();
    }

    this.router.navigate([table.route]);
  }

  status(item: any, expandCollapseIcon: HTMLElement) {
    if (expandCollapseIcon) {
      expandCollapseIcon.focus();
    }

    return (item.status = !item.status);
  }

  onTabKey(event: KeyboardEvent, table: any, type: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.navigateToTable(table, type);
    }
  }

  onKeyUpStatus(event: KeyboardEvent, item: any, expandCollapseIcon: HTMLElement) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.status(item, expandCollapseIcon);
      event.stopPropagation();
    }
  }

  // onScroll() {
  //   TwineCommon.hideDropdownOnScroll();
  // }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  showDeleteConfirmModalData() {
    if (this.wbsTypeDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationDescription'),
      ];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        keywordToType: keywordToType
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('ok');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.wbsTypeDeleteConfirmModal.init(data);
      this.wbsTypeDeleteConfirmModal.show();
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType : SnackbarEntryMessageType
  ) {
    this._snackbarService.show(SystemlevelTablesComponent.constRouter, messageType, messageId, actionType);
  }
}

export class LibraryType {
  type: string;
  status: boolean;
  name: string;
  elements: LibraryElement[];
  translationNeeded = false;
}

export class LibraryElement {
  id: string;
  name: string;
  createdBy: string;
  lastModified: string;
  action: string;
  route: string;
  isOnline: boolean;
  focused: boolean;
  translationNeeded = false;
  isDefault = false;
}
