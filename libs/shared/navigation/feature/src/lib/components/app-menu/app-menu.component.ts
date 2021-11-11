import { combineLatest } from 'rxjs';
import { AfterViewInit, Component, HostListener, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
})
export class AppMenuComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() menuOptions: MenuOptions;

  isSidebarExpanded: boolean;
  activeMenu: string[];
  isSubMenuExpanded = false;
  shouldChangeExpanded: boolean;

  clickedInside = false;

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout() {
    if (!this.clickedInside) {
      if (this.isSidebarExpanded === false && this.isSubMenuExpanded === true) {
        this.isSubMenuExpanded = false;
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
      this.isSubMenuExpanded = false;
      setTimeout(() => {
        this.setDefaultActiveElement();
      }, 300);
    });
  }

  ngAfterViewInit() {
    this.setDefaultActiveElement();
  }

  toggleSubMenu() {
    this.isSubMenuExpanded = !this.isSubMenuExpanded;
    setTimeout(() => {
      this.setDefaultActiveElement();
    }, 300);
  }

  navigateTo(url: string) {
    this.isSubMenuExpanded = false;
    this.router.navigate([url]);
  }

  subMenuNavigateTo(url: string) {
    if (this.isSidebarExpanded === false) {
      this.isSubMenuExpanded = false;
    }
    this.router.navigate([url]);
  }

  setDefaultActiveElement() {
    if (this.activeMenu && this.activeMenu.length > 0) {
      if (this.activeMenu.length > 1) {
        this.isSubMenuExpanded
          ? this.setActiveElement(document.getElementById(this.activeMenu[0]))
          : this.setActiveElement(document.getElementById(this.activeMenu[1]));
      } else {
        this.setActiveElement(document.getElementById(this.activeMenu[0]));
      }

      if (this.shouldChangeExpanded) {
        this.isSubMenuExpanded = !this.shouldChangeExpanded;
      }
    }
  }

  setActiveElement(element: Element) {
    const active = document.getElementsByClassName('menu-active')[0];
    if (active) {
      if (element && active.classList === element.classList) {
        return;
      }
      if (element) {
        active.classList.remove('menu-active');
      }
    }
    if (element) {
      element.classList.add('menu-active');
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.shouldChangeExpanded = false;
  }
}
