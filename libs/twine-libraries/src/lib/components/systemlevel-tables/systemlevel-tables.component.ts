import { Component, OnInit, Input } from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { Router, ActivatedRoute } from '@angular/router';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss']
})
export class SystemlevelTablesComponent implements OnInit {
  nomenclature = {
    title: 'SYSTEM-LEVEL TABLES'
  };

  @Input() NomenTitle: string;
  menuItems: DropdownItem[] = [];
  getElementText = LocalizationManager.getElementText;

  libraryTypes = [
    {
      type: 'cost',
      name: 'Cost Types',
      status: true,
      elements: [{ name: 'Cost Type Table', action: 'newPage', route: '/libraries/cost/costtypetable' }]
    },
    {
      type: 'wbs',
      status: true,
      name: 'Work Breakdown Structures (WBS)'
    },
    {
      type: 'units',
      status: true,
      name: 'Units',
      elements: [{ name: 'Units Table', action: 'newPage', route: '/libraries/units' }]
    }
  ];

  // TODO: TODO: Modify this when these libraries are in scope
  notInScopeLibraryTypes = [
    { type: 'formula', status: true, name: 'Formulas' },
    { type: 'labor', status: true, name: 'Labor Definition & Rates' },
    { type: 'equipment', status: true, name: 'Equipment Definition & Rates' },
    { type: 'markup', status: true, name: 'Markups,Taxes & Bonds' },
    { type: 'subcontractor', status: true, name: 'Subs & Suppliers Rates' }
  ];
  constructor(private readonly route: ActivatedRoute, private readonly router: Router) {}

  ngOnInit() {
    let item = new DropdownItem(this.getElementText('SystemLevelTableComponent_WorkBreakdownStructure(WBS)'));
    item.action = () => this.router.navigate([`/libraries/cost/wbsCreate`]);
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
  }

  ngAfterViewChecked() {
    if (this.route.snapshot.url[0] !== undefined && this.route.snapshot.url[0].path === 'cost') {
      this.libraryTypes.forEach(element => {
        if (element.type === 'cost') {
          element.status = false;
        }
      });
    }
  }

  navigateToTable(tableName: string) {
    const table = this.libraryTypes.find(t => t.elements.find(e => e.name == tableName));

    switch (table.type) {
      case (table.type = 'cost'): {
        this.router.navigate(['/libraries/cost/costtypetable']);
        break;
      }
      case (table.type = 'units'): {
        this.router.navigate(['/libraries/units']);
        break;
      }
    }
  }

  onTabKey(event: KeyboardEvent, tableName: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToTable(tableName);
    }
  }
}
