import { Component, OnInit, Input } from '@angular/core';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { Router, ActivatedRoute } from '@angular/router';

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
    let item = new DropdownItem(this.getElementText('SystemLevelTableComponent_Import'));
    item.action = () => this.router.navigate([`/libraries`]);
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_StartFromSampleHierarchy'));
    item.action = () => this.router.navigate([`/libraries`]);
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('SystemLevelTableComponent_StartFromScratch'));
    item.action = () => this.router.navigate([`/libraries`]);
    this.menuItems.push(item);
  }
  
  ngAfterViewChecked(){   
    if(this.route.snapshot.url[0] !== undefined && this.route.snapshot.url[0].path==="cost"){
    this.libraryTypes.forEach(element => {
      if(element.type==="cost")
      {
        element.status=false;
      }
    })
  }
}

}
