import { Component } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-tree-switcher',
  templateUrl: './tree-switcher.component.html',
  styleUrl: './tree-switcher.component.scss',
})
export class TreeSwitcherComponent {
  
  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  switchClick($event: boolean): void {
    this.searchFacade.toggleTreeView($event);
  }
}
