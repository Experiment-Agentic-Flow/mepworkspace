import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ICON_PATHS, TOGGLE_TEXT } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent implements OnInit {
  @Input() isHideCategoriesBtnAvailable?: boolean = true;
  isToggled = false;
  icon: string;
  text: string;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router
  ) {}

  ngOnInit() {
    this.searchFacade.toggleTreeView$.subscribe((browseCategory) => {
      this.isToggled = browseCategory;
      this.setToggleButton();
    });
  }

  toggleButton(): void {
    this.isToggled = !this.isToggled;
    this.setToggleButton();
    this.searchFacade.toggleTreeView(this.isToggled);
  }

  setToggleButton() {
    const state = this.isToggled ? 'toggled' : 'untoggled';
    this.icon = ICON_PATHS[state];
    this.text = TOGGLE_TEXT[state];
  }

  navigateToHomePage() {
    this.router.navigate(['/homepage']);
  }
}
