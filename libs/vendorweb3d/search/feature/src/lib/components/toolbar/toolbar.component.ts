import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ICON_PATHS, TOGGLE_TEXT } from '@hcworkspace/vendorweb3d/search/model';
import { SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ToolbarComponent implements OnInit {
  @Input() isHideCategoriesBtnAvailable?: boolean = true;
  isToggled = false;
  icon: string;
  text: string;
  mode: string;

  constructor(
    private readonly searchFacade: Vendorweb3dSearchFacade,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly searchControlService: SearchControlService
  ) {}

  ngOnInit() {
    this.searchFacade.toggleTreeView$.subscribe((browseCategory) => {
      this.isToggled = browseCategory;
      this.setToggleButton();
    });

    this.activatedRoute.queryParams.subscribe((params) => {
      this.mode = params['mode'];
    });
  }

  toggleButton(): void {
    this.isToggled = !this.isToggled;
    this.setToggleButton();
    this.setIgnoreToggle();
    const showCategories = this.isToggled ? true : null;
    this.setQuery(showCategories);
    this.searchFacade.toggleTreeView(this.isToggled);
    this.clearSelectedSchedule();
    this.clearSelectedProducts();
  }

  setIgnoreToggle(): void {
    if (!this.isToggled && this.mode === SearchViewModes.TreeView) {
      this.searchControlService.setIgnoreToggle(false);
    } else {
      this.searchControlService.setIgnoreToggle(true);
    }
  }

  setToggleButton() {
    const state = this.isToggled ? 'toggled' : 'untoggled';
    this.icon = ICON_PATHS[state];
    this.text = TOGGLE_TEXT[state];
  }

  setQuery(showCategories?: boolean): void {
    this.router.navigate([], {
      queryParams: { showCategories: showCategories, path: null, manufProductLine: null, mode: SearchViewModes.Filter },
      queryParamsHandling: 'merge',
    });
  }

  clearSelectedSchedule(): void {
    if (!this.isToggled) {
      this.searchFacade.clearSelectedSchedule();
    }
  }

  clearSelectedProducts(): void {
    if (!this.isToggled) {
      this.searchFacade.clearSelectedProductsWithFiles();
    }
  }
}
