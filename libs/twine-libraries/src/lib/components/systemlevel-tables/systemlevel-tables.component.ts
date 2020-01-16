import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { Router, ActivatedRoute } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SystemwbsesFacade, WbsTypeEntity } from '@hcworkspace/twine-persist';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TwineCommon } from '../../utils/common/common';
import { BsConfirmModalComponent, ConfirmModalData } from '../../common/modals/bs-confirm-modal.component';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'hcworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss']
})
export class SystemlevelTablesComponent implements OnInit {
  private myScrollContainer: ElementRef;
  @ViewChild('scroll', { static: true }) set setScrollContainer(value: ElementRef) {
    if (value) {
      this.myScrollContainer = value;
    }
  }
  @ViewChild('wbsTypeDeleteConfirmModal', { static: true }) wbsTypeDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsTypeCantDeleteModal', { static: true }) wbsTypeCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal', { static: true }) wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;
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
  getElementText = LocalizationManager.getElementText;
  libraryTypes: LibraryType[] = [
    {
      type: 'cost',
      name: 'Cost Types',
      status: true,
      elements: [
        {
          id: '',
          name: 'Cost Type Table',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/costtypetable',
          isOnline: false,
          focused: false
        }
      ]
    },
    {
      type: 'wbsType',
      status: true,
      name: 'Work Breakdown Structures (WBS)',
      elements: []
    },
    {
      type: 'units',
      status: true,
      name: 'Units',
      elements: [
        {
          id: '',
          name: 'Units Table',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/units/unitstable',
          isOnline: false,
          focused: false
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
    private readonly _snackbarService: SnackbarService
  ) { }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(data => {
      if (data) {
        let libraryType = this.libraryTypes.find(element => element.type === 'wbsType');
        if (libraryType) {
          let elements: LibraryElement[] = [];
          data.forEach(wbsType => {
            elements.push({
              id: wbsType.id,
              name: wbsType.name,
              createdBy: wbsType.createdBy,
              lastModified: wbsType.lastModified ? wbsType.lastModified.toString() : "",
              action: 'newPage',
              isOnline: wbsType.isOnline,
              route: `/libraries/wbs/${wbsType.rootWorkBreakDownTypeId}`,
              focused: false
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
          'SystemLevelTablesComponent_WbsTypeDeleted',
          [],
          SnackbarEntryActionType.None
        );
      }

      this.systemWbsesFacade.clearDeletedWbsType();
    });

    this.systemWbsesFacade.loadAllSystemWbses();
    this.loading = true;

    let item = new DropdownItem(this.getElementText('SystemLevelTableComponent_WorkBreakdownStructure'));
    item.action = () => {
      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.router.navigate([`/libraries/wbs/create`]);
    };
    this.menuItems.push(item);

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

    let onlineItem = new DropdownItem(LocalizationManager.getElementText('Enable WBS Table Sharing'));
    onlineItem.key = WbsMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText('Disable WBS Table Sharing'));
    offlineItem.key = WbsMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);

    if (this.route.snapshot.url.last() != null) {
      const path = this.route.snapshot.url.last().path;
      const ltype = this.libraryTypes.find(lt => lt.type === path);
      ltype.status = false;

      let containerElement = this.myScrollContainer.nativeElement;

      if (containerElement) {
        containerElement.focus();
      }

      if (ltype.type !== 'wbsType') {
        setTimeout(() => {
          let element = document.getElementById(ltype.type);

          if (element) {
            element.focus();
          }
        }, 0)
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  resetToSelectedWbs() {
    const path = this.route.snapshot.url.last().path;
    const ltype = this.libraryTypes.find(lt => lt.type === path);
    this.myScrollContainer.nativeElement.focus();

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

    if (key == WbsMoreKeys.deleteWbsType) {
      this.checkWbsTypeIsInUse(wbsType);
    }
  }

  changeOnlineSettings(wbsType: WbsTypeDto, newValue: boolean) {
    const patch = new JsonPatch();
    patch.replace('isOnline', newValue);

    this.systemWbsesFacade.updateWbsType(wbsType.id, patch);
    // deal with success or failure on update
    this.systemWbsesFacade.getUpdated$.subscribe(result => {
      // the getUpdated$ fires with null result sometimes, so check for non-null and be sure this firing is the data we want
      if (result && result.id == wbsType.id)
        wbsType.isOnline = newValue;
    },
      error => {
        // TODO: handle errors - show snackbar?
        console.log("Error updating Online: " + error);
      });

  }

  changeWbsTypeOnlineStatus(wbsType: WbsTypeDto, newValue: boolean) {
    if (!newValue) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(wbsType.id).subscribe(result => {
        if (result) {
          this.showCantChangeOnlineModal();
        }
        else {
          this.changeOnlineSettings(wbsType, newValue);
        }
      })
    }
    else {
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

  private showCantDeleteModal() {
    if (this.wbsTypeCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = LocalizationManager.getElementText('WbsTypeDeleteCantDeleteWarning_Title');
      data.paragraphs = [
        LocalizationManager.getElementText('WbsTypeDeleteCantDeleteWarning_Paragraph')
      ];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.wbsTypeCantDeleteModal.init(data);
      this.wbsTypeCantDeleteModal.show();
    }
  }

  private showCantChangeOnlineModal() {
    if (this.wbsTypeCantChangeOnlineModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = LocalizationManager.getElementText('WbsTypeDeleteCantChangeOnlineWarning_Title');
      data.paragraphs = [
        LocalizationManager.getElementText('WbsTypeDeleteCantChangeOnlineWarning_Paragraph')
      ];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.wbsTypeCantChangeOnlineModal.init(data);
      this.wbsTypeCantChangeOnlineModal.show();
    }
  }

  navigateToTable(table: any, type: string) {
    if (type === 'wbsType') {
      let splitRoute = table.route.split('/');
      let selectedId = splitRoute[3];

      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.systemWbsesFacade.selectWbsTypes(selectedId);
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
      data.width = "450px";

      data.title = LocalizationManager.getElementText('SystemLevelTablesComponent_ConfirmWbsTypeDeletedTitle');
      data.paragraphs = [LocalizationManager.getElementText('SystemLevelTablesComponent_ConfirmWbsTypeDeletedParagraph')];

      data.inputLabel = LocalizationManager.getElementText('SystemLevelTablesComponent_ConfirmWbsTypeDeletedConfirmTextIndicator');
      data.confirmText = LocalizationManager.getElementText("SystemLevelTablesComponent_ConfirmWbsTypeDeletedConfirmText").toLocaleLowerCase();

      data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
      data.okText = LocalizationManager.getElementText('SystemLevelTablesComponent_ConfirmWbsTypeDeletedConfirmText');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      }

      this.wbsTypeDeleteConfirmModal.init(data);
      this.wbsTypeDeleteConfirmModal.show();
    }
  }

  // Also used as snackbar id
  static readonly constRouter = 'WBS Type';

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    messageArgs: string[],
    actionType: SnackbarEntryActionType,
    messageType = SnackbarEntryMessageType.Success
  ) {
    this._snackbarService.show(
      SystemlevelTablesComponent.constRouter,
      messageType,
      LocalizationManager.getElementText(messageId, messageArgs),
      actionType
    );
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
}
