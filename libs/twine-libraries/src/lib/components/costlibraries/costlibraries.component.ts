import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../../common/BaseDropdown';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss']
})
export class CostLibrariesComponent implements OnInit {
  menuItems: DropdownItem[] = [];
  getElementText = this.translation.translate;

  constructor(private router: Router, private translation: TranslocoService) {}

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
