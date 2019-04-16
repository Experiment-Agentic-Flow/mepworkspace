import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { CreateComponent } from './create/create.component';

@Component({
  selector: 'hcworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss']
})
export class CostlibrariesComponent implements OnInit, OnDestroy {
  menuItems: DropdownItem[] = [];
  getElementText = LocalizationManager.getElementText;
  newCostLibraries = null;

  constructor(private router: Router, private createComponent: CreateComponent) {}

  ngOnInit() {
    let item = new DropdownItem(this.getElementText('CostLibrariesComponent_ImportExistingCostLibrary'));
    item.action = () => this.router.navigate([`/libraries`]);
    this.menuItems.push(item);

    item = new DropdownItem(this.getElementText('CostLibrariesComponent_StartFromScratch'));
    item.url = '/libraries/costs/create';
    this.menuItems.push(item);
    this.newCostLibraries = localStorage.getItem(this.createComponent.key);
  }

  ngOnDestroy() {
    localStorage.removeItem(this.createComponent.key);
  }

  btnClick() {
    return this.router.navigate([`/libraries/costs/create`]);
  }
}
