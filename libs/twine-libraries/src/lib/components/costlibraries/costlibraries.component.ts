import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';

@Component({
  selector: 'hcworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss']
})
export class CostLibrariesComponent implements OnInit {
  menuItems: DropdownItem[] = [];
  getElementText = LocalizationManager.getElementText;

  constructor(private router: Router) {}

  ngOnInit() {
    let item = new DropdownItem(this.getElementText('CostLibrariesComponent_ImportExistingCostLibrary'));
    item.action = () => this.router.navigate([`/libraries`]);
    item.disabled = true;
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('CostLibrariesComponent_StartFromScratch'));
    item.url = '/libraries/costs/create';
    this.menuItems.push(item);
  }

  btnClick() {
    return this.router.navigate([`/libraries/costs/create`]);
  }

  newCostLibraryFromScratch() {
    this.router.navigate(["/libraries/costs/create"]);
  }
}
