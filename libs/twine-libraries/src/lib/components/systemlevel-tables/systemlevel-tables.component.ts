import {
  Component,
  OnInit,
  Input,
  ViewChild,
  ElementRef
} from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { Router, ActivatedRoute } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import * as _ from 'lodash';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TwineCommon } from '../../utils/common/common';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import * as $ from "jquery";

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
      (this.myScrollContainer.nativeElement as HTMLElement).addEventListener("scroll", this.onScroll);
      this.resetToSelectedWbs();
    }
  }
  @ViewChild('deleteInput', { static: false }) deleteInput: ElementRef;
  nomenclature = {
    title: 'SYSTEM-LEVEL TABLES',
    systemWbses: null
  };

  @Input() NomenTitle: string;
  menuItems: DropdownItem[] = [];
  wbsType: WbsTypeDto;
  moreMenuItems: DropdownItem[] = [];
  getElementText = LocalizationManager.getElementText;
  deleteText: string = '';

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
          isOnline: false
        }
      ]
    },
    {
      type: 'wbs',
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
          isOnline: false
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
  systemWbses: any;
  wbs: any;
  isResetedToSelectedRow: boolean = false;
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private readonly _snackbarService: SnackbarService
  ) { }
  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(data => {
      if (data && data.length > 0) {
        let libraryType = this.libraryTypes.find(element => element.type === 'wbs');
        if (libraryType) {
          let elements: LibraryElement[] = [];
          data.forEach(wbs => {
            elements.push({
              id: wbs['id'],
              name: wbs['name'],
              createdBy: wbs['createdBy'],
              lastModified: wbs['lastModified'].toString(),
              action: 'newPage',
              isOnline: wbs['isOnline'],
              route: `/libraries/wbs/${wbs.rootWorkBreakDownTypeId}`
            });
          });

          libraryType.elements = elements;

          setTimeout(() => {
            if (this.route.snapshot.url[0] != null && this.route.snapshot.url[0].path === 'wbs') {
              this.isResetedToSelectedRow = false;
              this.resetToSelectedWbs();
            }
          })
        }
      }
    });

    this.systemWbsesFacade.loadAllSystemWbses();

    let item = new DropdownItem(this.getElementText('SystemLevelTableComponent_WorkBreakdownStructure(WBS)'));
    item.action = () => {
      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.router.navigate([`/libraries/wbs/create`]);
    };
    this.menuItems.push(item);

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

    let onlineItem = new DropdownItem(LocalizationManager.getElementText('Enable WBS Table Sharing'));
    onlineItem.key = WbsMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText('Disable WBS Table Sharing'));
    offlineItem.key = WbsMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_MarkupsTaxesAndBonds'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);
  }

  resetToSelectedWbs() {
    if (this.route.snapshot.url[0] != null && this.myScrollContainer && !this.isResetedToSelectedRow) {
      const path = this.route.snapshot.url[0].path;
      const ltype = this.libraryTypes.find(lt => lt.type === path);
      ltype.status = false;
      this.myScrollContainer.nativeElement.focus();

      if (ltype.type === 'wbs') {
        if (ltype.elements && ltype.elements.length > 0) {
          let selectionSubscription = this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
            if (selectedWbsTypes && selectedWbsTypes.length > 0) {
              let wbs = selectedWbsTypes.find(wt => wt.parentWorkBreakDownTypeId === null);

              if (wbs) {
                let element = document.getElementById('wbs' + wbs.id);

                if (element) {
                  element.focus();
                  this.isResetedToSelectedRow = true;
                }
              }
            }

            if (selectionSubscription) {
              selectionSubscription.unsubscribe();
            }
          });
        }
      }
      else {
        let element = document.getElementById(ltype.type);

        if (element) {
          element.focus();
          this.isResetedToSelectedRow = true;
        }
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
      wbsType.isOnline = !wbsType.isOnline;
      var wdto = { id: wbsType.id, IsOnline: wbsType.isOnline };
      const patch = new JsonPatch();
      patch.replace('isOnline', wdto.IsOnline);
      this.systemWbsesFacade.updateWbsType(wdto.id, patch);
    }

    if (key == WbsMoreKeys.deleteWbsType) {
      this.showDeletePopup(wbsType);
    }
  }

  private _keyCantDeleteModal: string = '#cantDeleteModal';

  //To display popup
  showDeletePopup(wbsType: WbsTypeDto) {
    this._keyCantDeleteModal = '#cantDeleteModal';
    this._keyCantDeleteModal = this._keyCantDeleteModal + wbsType.id;
    $(this._keyCantDeleteModal).show();
    setTimeout(() => {
      if (this.deleteInput) {
        this.deleteInput.nativeElement.focus();
      }
    });
  }

  //To hide delete popup
  hideDeletePopup() {
    $(this._keyCantDeleteModal).hide();
    this.value = '';
  }

  //Enable or disable delete button in the popup
  get deleteButtonDisabled() {
    // TODO: LOC
    if (this.value == 'delete')
      return false;
    else if (this.value! == 'delete' || this.hasValue || this.value.trim() == '')
      return true;
  }

  // To hold value from inputs
  get value() {
    return this.deleteText.toLowerCase();
  }
  set value(val: string) {
    this.deleteText = val;
  }

  get hasValue(): boolean { return this.value != undefined && this.value.length > 0; }

  // Also used as snackbar id
  static readonly constRouter = "Wbs";

  //Deleting Wbs Type
  deleteWbsType(wbsType: WbsTypeDto) {
    if (this.deleteText.toLowerCase() == 'delete') {
      this.systemWbsesFacade.deleteWbsType(wbsType.id);
      this.deleteText = "";
    }
    this.hideDeletePopup();
    this.showSnackbar("SystemLevelTablesComponent_WbsTypeDeleted", [], SnackbarEntryActionType.None, undefined);
  }


  // Snackbar stuff
  public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(SystemlevelTablesComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None);
  }

  navigateToTable(table: any, type: string) {
    if (type === 'wbs') {
      let splitRoute = table.route.split('/');
      let selectedId = splitRoute[3];

      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.systemWbsesFacade.selectWbsTypes(selectedId);
    }

    this.router.navigate([table.route]);
  }

  status(item: any) {
    return (item.status = !item.status);
  }

  onTabKey(event: KeyboardEvent, table: any, type: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToTable(table, type);
    }
  }

  onKeyUpStatus(event: KeyboardEvent, item: any) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.status(item);
      event.stopPropagation();
    }
  }

  onScroll() {
    TwineCommon.hideDropdownOnScroll();
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}

enum WbsMoreKeys {
  statusOnline = 'Enable WBS Table Sharing',
  statusOffline = 'Disable WBS Table Sharing',
  deleteWbsType = 'delete'
}

export enum SnackbarEntryActionType {
  None,
  Undo,
  Retry
}

export enum SnackbarEntryMessageType {
  Success,
  Error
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
}
