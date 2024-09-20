import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent {
  isToggled = true;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router
  ) {}

  toggleButton(): void {
    this.isToggled = !this.isToggled;
    this.searchFacade.toggleTreeView(this.isToggled);
  }

  navigateToHomePage() {
    this.router.navigate(['/homepage']);
  }
}
