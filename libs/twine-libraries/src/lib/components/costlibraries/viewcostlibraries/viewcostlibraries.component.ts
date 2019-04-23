import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CreateComponent } from '../../../components/costlibraries/create/create.component';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewcostlibrariesComponent implements OnInit, OnDestroy {
  newCostLibraries = null;
  moreItems: DropdownItem[] = [];

  constructor(private router: Router, private createComponent: CreateComponent) { }

  ngOnInit() {
    this.newCostLibraries = localStorage.getItem(this.createComponent.key);
    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
        moreMenuItems.key = MoreKeys.Delete;
        this.moreItems.push(moreMenuItems);
  }
  ngOnDestroy() {
    localStorage.removeItem(this.createComponent.key);
  }

  moreClicked(key: string) {
    if (key == "delete")
        localStorage.removeItem(this.createComponent.key)
}
}
