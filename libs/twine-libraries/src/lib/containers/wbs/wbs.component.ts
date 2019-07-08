import { Component } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';

@Component({
  selector: 'hcworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent {
  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];

  ngOnInit() {
    this.setBreadcrumbs('wbs table [1]');
  }

  addLevel() {
    alert('TODO: Add Level 1');
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Wbses'), '/libraries']);
    this.breadcrumbItems.push([libName, '']);
  }
}
