import { Component, OnInit } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {

  readonly breadcrumbItems: [string, string][] = [];

  constructor() { }

  ngOnInit() {
    this.setBreadcrumbs('UNITS TABLE')
  }

  addLevel() {
    alert('TODO: Add ');
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }
}
