import { AfterContentChecked, Component, HostListener, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
  standalone: false
})
export class AppMenuComponent implements OnInit, AfterContentChecked, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() menuOptions: MenuOptions;

  isSidebarExpanded: boolean;
  activeMenu: string[];
  expandedMenu: string;
  shouldChangeExpanded: boolean;
  element: Element;

  clickedInside = false;

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout() {
    if (!this.clickedInside) {
      if (this.isSidebarExpanded === false && !!this.expandedMenu) {
        this.expandedMenu = undefined;
        setTimeout(() => {
          this.setDefaultActiveElement();
        }, 300);
      }
    }
    this.clickedInside = false;
  }
  constructor(private router: Router, private navigationFacade: NavigationFacade) {}

  ngOnInit(): void {
    combineLatest([this.navigationFacade.activeMenu$, this.navigationFacade.isMenuTypeLoaded$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([activeMenu, isLoaded]) => isLoaded)
      )
      .subscribe(([activeMenu, isLoaded]) => {
        this.activeMenu = activeMenu;
        setTimeout(() => {
          this.setDefaultActiveElement();
        }, 300);
      });

    this.navigationFacade.shouldChangeExpanded$.pipe(takeUntil(this.unsubscribe$)).subscribe((shouldChangeExpanded) => {
      this.shouldChangeExpanded = shouldChangeExpanded;
    });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSidebarExpanded) => {
      this.isSidebarExpanded = isSidebarExpanded;
      this.expandedMenu = undefined;
      setTimeout(() => {
        this.setDefaultActiveElement();
      }, 300);
    });
  }

  ngAfterContentChecked() {
    this.setDefaultActiveElement();
  }

  toggleSubMenu(menuId: string) {
    this.expandedMenu === menuId ? (this.expandedMenu = undefined) : (this.expandedMenu = menuId);
    setTimeout(() => {
      this.setDefaultActiveElement();
    }, 300);
  }

  navigateTo(url: string) {
    this.expandedMenu = undefined;
    this.router.navigate([url]);
  }

  subMenuNavigateTo(url: string) {
    if (this.isSidebarExpanded === false) {
      this.expandedMenu = undefined;
    }
    this.router.navigate([url]);
  }

  setDefaultActiveElement() {
    if (this.activeMenu && this.activeMenu.length > 0) {
      if (this.activeMenu.length > 1) {
        !!this.expandedMenu
          ? (this.element = document.getElementById(this.activeMenu[0]))
          : (this.element = document.getElementById(this.activeMenu[1]));
      } else {
        this.element = document.getElementById(this.activeMenu[0]);
      }

      if (this.shouldChangeExpanded) {
        this.expandedMenu = undefined;
      }
    } else {
      this.element = null;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.shouldChangeExpanded = false;
  }
}
