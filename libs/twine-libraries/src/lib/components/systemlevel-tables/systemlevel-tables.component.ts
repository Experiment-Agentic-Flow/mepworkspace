import {
  Component,
  OnInit,
  Input,
  OnChanges,
  AfterViewChecked,
  ViewChild,
  ElementRef,
  AfterViewInit
} from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { Router, ActivatedRoute } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import * as _ from 'lodash';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

@Component({
  selector: 'hcworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss']
})
export class SystemlevelTablesComponent implements OnInit, AfterViewChecked {
  @ViewChild('scroll', { static: false }) private myScrollContainer: ElementRef;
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

  libraryTypes = [
    {
      type: 'cost',
      name: 'Cost Types',
      status: true,
      elements: [
        {
          name: 'Cost Type Table',
          lastModifiedBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/costtypetable'
        }
      ]
    },
    {
      type: 'wbs',
      status: true,
      name: 'Work Breakdown Structures (WBS)',
      elements: [{ id: '', name: 'WBS', lastModifiedBy: '', lastModified: '', action: 'newPage', route: '/libraries/wbs' }]
    },
    {
      type: 'units',
      status: true,
      name: 'Units',
      elements: [
        { name: 'Units Table', lastModifiedBy: '', lastModified: '', action: 'newPage', route: '/libraries/units' }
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
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private readonly _snackbarService: SnackbarService

  ) {}
  ngOnInit() {
    this.systemWbses = this.systemWbsesFacade.allSystemWbses$;
    this.systemWbsesFacade.loadAllSystemWbses();
    this.libraryTypes.forEach(element => {
      if (element.type === 'wbs') {
        this.systemWbses.subscribe(data => {
          element.elements.clear();
          data.forEach(wbs => {
            element.elements.push({
              id: wbs['id'],
              name: wbs['name'],
              lastModifiedBy: wbs['lastModifiedBy'],
              lastModified: wbs['lastModified'],
              action: 'newPage',
              route: `/libraries/wbs/${wbs.rootWorkBreakDownTypeId}`
            });
          });
        });
      }
    });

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
    
    let onlineItem = new DropdownItem(LocalizationManager.getElementText("Enable WBS Table Sharing"));
    onlineItem.key = VclMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText("Disable WBS Table Sharing"));
    offlineItem.key = VclMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
   
    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_MarkupsTaxesAndBonds'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);
    if (this.route.snapshot.url[0] !== undefined) {
      const path = this.route.snapshot.url[0].path;
      const ltype = _.find(this.libraryTypes, function(lt) {
        return lt.type === path;
      });
      ltype.status = false;
      this.setFocusOnId = 'table-name-wbs';
    }
  }
  public setFocusOnId: string;

  ngAfterViewChecked() {
    if (this.setFocusOnId) {
      let id = this.setFocusOnId;

      let element = document.getElementById(id);
      if (element) {
        this.scrollToBottom();
        this.setFocusOnId = '';
        element.focus();
      }
    }
  }
  getMoreItems(wbsT: WbsTypeDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (wbsT.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOffline);
      available.push(offline)
    } else {
      const online = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOnline);
      available.push(online)
    }

    const deleteItem = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteItem)

    return available;
  }
   moreClicked(key: string, wbsType: WbsTypeDto) 
   {
    if (key == VclMoreKeys.statusOnline || key == VclMoreKeys.statusOffline) {
      wbsType.isOnline = !wbsType.isOnline;
      var wdto = { "id": wbsType.id, "IsOnline": wbsType.isOnline };
      const patch = new JsonPatch();
      patch.replace("isOnline", wdto.IsOnline);
      this.systemWbsesFacade.updateWbsType(wdto.id, patch);

      if (wbsType.isOnline) {
        this.showSnackbar("SystemlevelTablesComponent_WbsIsOnline", [], SnackbarEntryActionType.None, undefined);
      }
      if (!wbsType.isOnline) {
        this.showSnackbar("SystemlevelTablesComponent_WbsIsOffline", [], SnackbarEntryActionType.None, undefined);
      }
    }
  }

  private scrollToBottom() {
    // Scroll to div's bottom
    this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
  }

  
  // Also used as snackbar id
  static readonly constRouter = "Wbs";
  // Snackbar stuff
  public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(SystemlevelTablesComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None);
  }

  navigateToTable(table: any, type: string) {
    if (type === 'wbs') {
      let splitRoute = table.route.split('/');
      let selectedId = splitRoute[3];

      this.systemWbsesFacade.selectWbsTypes(selectedId);
    }

    this.router.navigate([table.route]);
  }

  status(item: any) {
    return (item.status = !item.status);
  }

  onTabKey(event: KeyboardEvent, table: any, type: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToTable(table.route, type);
    }
  }
}

enum VclMoreKeys {
  statusOnline = "Enable WBS Table Sharing",
  statusOffline = "Disable WBS Table Sharing"
}