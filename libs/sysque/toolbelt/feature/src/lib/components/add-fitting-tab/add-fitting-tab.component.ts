import { Component } from '@angular/core';
import { CurateSearchComponent } from './curate-search/curate-search.component';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { SelectionVm } from '../../models/selection-vm';

@Component({
  selector: 'hcworkspace-add-fitting-tab',
  templateUrl: './add-fitting-tab.component.html',
  styleUrls: ['./add-fitting-tab.component.scss'],
})
export class AddFittingTabComponent {
  activeTab = 'Curate Search';
  tabs = [
    {
      id: 'Curate Search',
      active: true,
      label: 'Curate Search',
    },
    {
      id: 'Tree View',
      label: 'Tree View',
      active: false,
    },
  ];

 

  onTabChange(e: any) {
    this.activeTab = e.detail;
  }
}
