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
  getElementText = LocalizationManager.getElementText;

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
      elements: [{ name: 'WBS', lastModifiedBy: '', lastModified: '', action: 'newPage', route: '/libraries/wbs' }]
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
    private systemWbsesFacade: SystemwbsesFacade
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

  private scrollToBottom() {
    // Scroll to div's bottom
    this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
  }

  get wbsType(): any {
    return this.libraryTypes && this.libraryTypes.any(i => i.elements['name']);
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
