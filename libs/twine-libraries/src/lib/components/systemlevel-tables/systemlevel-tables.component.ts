import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { Router, ActivatedRoute } from '@angular/router';
import { Key } from '@grapecity/wijmo';
import { SystemwbsesFacade, WbsTypeEntity } from '@hcworkspace/twine-persist';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { WbsTypeDto, WbsTypeClients } from '@hcworkspace/twine-persist';
import { JsonPatch } from '@hcworkspace/twine-persist';
import { TwineCommon } from '../../utils/common/common';
import { BsConfirmModalComponent, ConfirmModalData } from '../../common/modals/bs-confirm-modal.component';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { CostLibraryService } from '@hcworkspace/twine-persist';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss']
})
export class SystemlevelTablesComponent implements OnInit {
  private myScrollContainer: ElementRef;
  @ViewChild('scroll', { static: false }) set setScrollContainer(value: ElementRef) {
    if (value) {
      this.myScrollContainer = value;
    }
  }
  @ViewChild('wbsTypeDeleteConfirmModal', { static: false }) wbsTypeDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsTypeCantDeleteModal', { static: false }) wbsTypeCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal', { static: false }) wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;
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
          isDefault: false
        }
      ]
    },
    {
      type: 'wbsType',
      status: true,
      name: 'libraries.systemLevelTables.tableName.wbsTable',
      translationNeeded: true,
      elements: []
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
          isDefault: false
        }
      ]
    }
  ];

  // TODO: TODO: Modify this when these libraries are in scope
  notInScopeLibraryTypes = [
    { type: 'formula', status: true, name: 'Formulas' },
    { type: 'labor', status: true, name: 'Labor Definition and Rates' },
    { type: 'equipment', status: true, name: 'Equipment Definition and Rates' },
    { type: 'markup', status: true, name: 'Markups,Taxes and Bonds' },
    { type: 'subcontractor', status: true, name: 'Subs and Suppliers Rates' }
  ];
  //systemWbses: any;
  //wbs: any;
  deleteWbsTypeDto: WbsTypeDto;
  loading: boolean = false;
  private unsubscribe = new Subject<void>();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryService: CostLibraryService,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {}

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(data => {
      if (data) {
        let libraryType = this.libraryTypes.find(element => element.type === 'wbsType');
        if (libraryType) {
          let elements: LibraryElement[] = [];
          // Include system WBSes only
          data.filter(wt => wt.wbsTypeClient == WbsTypeClients.system).forEach(wbsType => {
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
              isDefault: wbsType.isDefault
            });
          });

          libraryType.elements = elements;
        }
      }

      if (this.loading) {
        if (this.route.snapshot.url.last() != null && this.route.snapshot.url.last().path === 'wbsType') {
          setTimeout(() => {
            this.resetToSelectedWbs();
          }, 0);
        }

        this.loading = false;
      }
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        this.showSnackbar(
          this.translation.translate('libraries.systemLevelTables.snackBar.successfullyDeleted'),
          SnackbarEntryActionType.None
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
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadCreationMenu();
        this.loadMoreMenu();
      });

    if (this.route.snapshot.url.last() != null) {
      const path = this.route.snapshot.url.last().path;
      const ltype = this.libraryTypes.find(lt => lt.type === path);
      ltype.status = false;

      if (this.myScrollContainer) {
        let containerElement = this.myScrollContainer.nativeElement;

        if (containerElement) {
          containerElement.focus();
        }
      }

      if (ltype.type !== 'wbsType') {
        setTimeout(() => {
          let element = document.getElementById(ltype.type);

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

  loadMoreMenu() {
    this.moreMenuItems.clear();

    let onlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.enableSharing')
    );
    onlineItem.key = WbsMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.disableSharing')
    );
    offlineItem.key = WbsMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(this.translation.translate('delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  loadCreationMenu() {
    this.menuItems.clear();

    let item = new DropdownItem(this.translation.translate('libraries.systemLevelTables.tableName.wbsTable'));
    item.action = () => {
      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.router.navigate([`/wbs/create`]);
    };
    this.menuItems.push(item);
  }

  resetToSelectedWbs() {
    const path = this.route.snapshot.url.last().path;
    const ltype = this.libraryTypes.find(lt => lt.type === path);

    if (this.myScrollContainer && this.myScrollContainer.nativeElement) {
      this.myScrollContainer.nativeElement.focus();
    }

    if (ltype.type === 'wbsType') {
      if (ltype.elements && ltype.elements.length > 0) {
        let selectionSubscription = this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
          if (selectedWbsTypes && selectedWbsTypes.length > 0) {
            let wbsType = selectedWbsTypes.find(wt => !wt.parentWorkBreakDownTypeId); // get top of wbs hierarchy

            if (wbsType) {
              let element = document.getElementById('wbsType' + wbsType.id);

              if (element) {
                element.focus();
              }
            }
          }

          if (selectionSubscription) {
            selectionSubscription.unsubscribe();
          }
        });
      }
    }
  }

  getMoreItems(wbsT: WbsTypeDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (wbsT.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault(mmi => mmi.key === WbsMoreKeys.statusOffline);
      available.push(offline);
    } else {
      const online = this.moreMenuItems.firstOrDefault(mmi => mmi.key === WbsMoreKeys.statusOnline);
      available.push(online);
    }

    const deleteItem = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteItem);

    return available;
  }

  moreClicked(key: string, wbsType: WbsTypeDto) {
    if (key == WbsMoreKeys.statusOnline || key == WbsMoreKeys.statusOffline) {
      let newValue = key == WbsMoreKeys.statusOnline;
      this.changeWbsTypeOnlineStatus(wbsType, newValue);
    }

    if (key == WbsMoreKeys.deleteWbsType && !wbsType.isDefault) {
      this.checkWbsTypeIsInUse(wbsType);
    } else if (key == WbsMoreKeys.deleteWbsType && wbsType.isDefault) {
      this.showCantDeleteDefaultWbsTypeModal();
    }
  }

  changeOnlineSettings(wbsType: WbsTypeDto, newValue: boolean) {
    const patch = new JsonPatch();
    patch.replace('isOnline', newValue);

    this.systemWbsesFacade.updateWbsType(wbsType.id, patch);
    // deal with success or failure on update
    this.systemWbsesFacade.getUpdated$.subscribe(
      result => {
        // the getUpdated$ fires with null result sometimes, so check for non-null and be sure this firing is the data we want
        if (result && result.id == wbsType.id) wbsType.isOnline = newValue;
      },
      error => {
        // TODO: handle errors - show snackbar?
        console.log('Error updating Online: ' + error);
      }
    );
  }

  changeWbsTypeOnlineStatus(wbsType: WbsTypeDto, newValue: boolean) {
    if (!newValue) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(wbsType.id).subscribe(result => {
        if (result) {
          this.showCantChangeOnlineModal();
        } else {
          this.changeOnlineSettings(wbsType, newValue);
        }
      });
    } else {
      this.changeOnlineSettings(wbsType, newValue);
    }
  }

  //To display popup
  showDeletePopup(wbsType: WbsTypeDto) {
    this.deleteWbsTypeDto = wbsType;
    this.showConfirmModalData();
  }

  confirmOk() {
    if (this.deleteWbsTypeDto) {
      this.systemWbsesFacade.deleteWbsType(this.deleteWbsTypeDto.id);
    }
  }

  checkWbsTypeIsInUse(wbsType: WbsTypeDto) {
    this.costLibraryService.checkWbsTypeIsInUse(wbsType.id).subscribe(inUse => {
      if (inUse) {
        this.showCantDeleteModal();
      } else {
        this.showDeletePopup(wbsType);
      }
    });
  }

  confirmCancel() {
    this.deleteWbsTypeDto = undefined;
  }

  showCantDeleteModal() {
    if (this.wbsTypeCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteWbsTitle');
      data.paragraphs = [this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteWbsDescription')];

      data.okText = this.translation.translate('ok');

      this.wbsTypeCantDeleteModal.init(data);
      this.wbsTypeCantDeleteModal.show();
    }
  }

  showCantDeleteDefaultWbsTypeModal() {
    if (this.wbsTypeCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteDefaultWbsTypeTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.cantDeleteDefaultWbsTypeDescription')
      ];

      data.okText = this.translation.translate('ok');

      this.wbsTypeCantDeleteModal.init(data);
      this.wbsTypeCantDeleteModal.show();
    }
  }

  showCantChangeOnlineModal() {
    if (this.wbsTypeCantChangeOnlineModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineDescription')
      ];

      data.okText = this.translation.translate('ok');

      this.wbsTypeCantChangeOnlineModal.init(data);
      this.wbsTypeCantChangeOnlineModal.show();
    }
  }

  navigateToTable(table: any, type: string) {
    if (type === 'wbsType') {
      let splitRoute = table.route.split('/');
      let selectedId = splitRoute[3];

      this.systemWbsesFacade.clearSelectedWbsTypes();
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
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToTable(table, type);
    }
  }

  onKeyUpStatus(event: KeyboardEvent, item: any, expandCollapseIcon: HTMLElement) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.status(item, expandCollapseIcon);
      event.stopPropagation();
    }
  }

  // onScroll() {
  //   TwineCommon.hideDropdownOnScroll();
  // }

  onKeyPress(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  showConfirmModalData() {
    if (this.wbsTypeDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationDescription')
      ];

      data.confirmText = this.translation.translate('delete');
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        value: data.confirmText.toLowerCase()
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

  // Also used as snackbar id
  static readonly constRouter = 'WBS Type';

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType = SnackbarEntryMessageType.Success
  ) {
    this._snackbarService.show(SystemlevelTablesComponent.constRouter, messageType, messageId, actionType);
  }
}

enum WbsMoreKeys {
  statusOnline = 'Enable WBS Table Sharing',
  statusOffline = 'Disable WBS Table Sharing',
  deleteWbsType = 'delete'
}

export class LibraryType {
  type: string;
  status: boolean;
  name: string;
  elements: LibraryElement[];
  translationNeeded: boolean = false;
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
  translationNeeded: boolean = false;
  isDefault: boolean = false;
}
