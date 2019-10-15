import { Component, OnInit } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { UnitsTypeVM  as Units} from 'apps/twineui/src/app/viewModel/units';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {

  readonly breadcrumbItems: [string, string][] = [];
  unitsData: Units[] = [];

  constructor() { }

  ngOnInit() {
    this.setBreadcrumbs('UNITS TABLE')
  }

  // get adding() {
  //   return this.unitsData && this.unitsData.any(r => r.isNewUnit);
  // }

  addLevel() {
    //if (!this.adding) {
      var units = new Units();
      this.unitsData.push(units);
    
    //}
  }

  // addLevel() {
  //   alert('TODO: Add ');
  // }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }
}
