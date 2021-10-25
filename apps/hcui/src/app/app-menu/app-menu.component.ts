import { AfterViewInit, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MenuOptions } from '../menu/menu-options';
import { ActiveItemConfig } from './../menu/active-item-config';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
})
export class AppMenuComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() menuOptions: MenuOptions;

  // @Input('activeMenuItem') set activeMenuItem(value: string) {
  //   this.activeMenu = value;
  //   const route = this.router.url;
  //   setTimeout(() => {
  //     if (route.includes('estimates') && !this.verifyActiveItemConfigExists(value)) {
  //       this.activeItemConfigs.push({
  //         route: value,
  //         menuItemIds: ['menuEstimates'],
  //       });
  //     }
  //     this.setDefaultActiveElement();
  //   }, 300);
  // }

  // @Input('isSidebarExpanded') set isSidebarExpanded(value: boolean) {
  //   this.isSidebarExpanded = value;
  //   this.expanded = false;
  //   setTimeout(() => {
  //     this.setDefaultActiveElement();
  //   }, 300);
  // }

  isSidebarExpanded: boolean;
  activeMenu: string;
  isSubMenuExpanded = false;
  //expanded = false;
  activeMenuConfigs: ActiveItemConfig[] = [
    {
      route: 'estimates',
      menuItemIds: ['menuEstimates'],
    },
    {
      route: 'drawings',
      menuItemIds: ['menuDrawings'],
    },
    {
      route: 'systems',
      menuItemIds: ['menuSystems'],
    },
    {
      route: 'takeoff',
      menuItemIds: ['menuTakeoff'],
    },
    {
      route: 'ticksheet',
      menuItemIds: ['menuTicksheet'],
    },
    {
      route: 'graphical-takeoff',
      menuItemIds: ['menuGraphicalTakeoff'],
    },
    {
      route: 'search',
      menuItemIds: ['menuEstimateTakeoff'],
    },
    {
      route: 'custom-item',
      menuItemIds: ['menuEstimateTakeoff'],
    },
    {
      route: 'favorites',
      menuItemIds: ['menuEstimateTakeoff'],
    },
    {
      route: 'audit-trail',
      menuItemIds: ['menuEstimateTakeoff'],
    },
    {
      route: 'summary',
      menuItemIds: ['menuSummary'],
    },
    {
      route: 'mycontent',
      menuItemIds: ['menuMycontent'],
      shouldChangeExpanded: true,
    },
    {
      route: 'mydistributors',
      menuItemIds: ['menuMyDistributors'],
    },
    {
      route: 'sites',
      menuItemIds: ['menuSites'],
      shouldChangeExpanded: true,
    },
    {
      route: 'contacts',
      menuItemIds: ['menuContacts'],
      shouldChangeExpanded: true,
    },
    {
      route: 'labor',
      menuItemIds: ['menuLabor', 'menuCloseout'],
    },
    {
      route: 'general-expenses',
      menuItemIds: ['menuGeneralExpenses', 'menuCloseout'],
    },
    {
      route: 'rental-equipment',
      menuItemIds: ['menuRentalEquipment', 'menuCloseout'],
    },
    {
      route: 'sub-contractors',
      menuItemIds: ['menuSubContractors', 'menuCloseout'],
    },
    {
      route: 'final-pricing',
      menuItemIds: ['menuFinalPricing', 'menuCloseout'],
    },
    {
      route: 'closeout',
      menuItemIds: ['menuCloseout'],
    },
    {
      route: 'attachments',
      menuItemIds: ['menuAttachments'],
    },
    {
      route: 'projects',
      menuItemIds: ['menuProjects'],
    },
    {
      route: 'noproject',
      menuItemIds: ['menuEstimates'],
    },
  ];

  constructor(private router: Router, private navigationFacade: NavigationFacade) {}

  ngOnInit(): void {
    this.navigationFacade.activeMenu$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeMenu) => {
      this.activeMenu = activeMenu;
      setTimeout(() => {
        this.setDefaultActiveElement();
      }, 300);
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

  setDefaultActiveElement() {
    const activeMenu = this.activeMenuConfigs.find((menu) => menu.route === this.activeMenu);

    if (activeMenu) {
      if (activeMenu.menuItemIds.length !== 1) {
        this.isSubMenuExpanded
          ? this.setActiveElement(document.getElementById(activeMenu.menuItemIds[0]))
          : this.setActiveElement(document.getElementById(activeMenu.menuItemIds[1]));
      } else {
        this.setActiveElement(document.getElementById(activeMenu.menuItemIds[0]));
      }

      if (activeMenu.shouldChangeExpanded) {
        this.isSubMenuExpanded = !activeMenu.shouldChangeExpanded;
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
  }

  // verifyActiveItemConfigExists(route) {
  //   return this.activeMenuConfigs.some(function (c) {
  //     return c.route === route;
  //   });
  // }
}
