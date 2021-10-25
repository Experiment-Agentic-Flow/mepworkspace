import { Router } from '@angular/router';
import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { MenuOptions } from '../menu/menu-options';
import { ActiveItemConfig } from './../menu/active-item-config';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
})
export class AppMenuComponent implements OnInit, AfterViewInit {
  @Input() menuOptions: MenuOptions;
  @Input('activeMenuItem') set activeMenuItem(value: string) {
    this.activeItem = value;
    const route = this.router.url;
    setTimeout(() => {
      if (route.includes('estimates') && !this.verifyActiveItemConfigExists(value)) {
        this.activeItemConfigs.push({
          route: value,
          menuItemIds: ['menuEstimates'],
        });
      }
      this.setDefaultActiveElement();
    }, 300);
  }
  @Input('isSidebarExpanded') set isSidebarExpanded(value: boolean) {
    this.sidebarExpanded = value;
    this.expanded = false;
    setTimeout(() => {
      this.setDefaultActiveElement();
    }, 300);
  }

  sidebarExpanded: boolean;
  activeItem: string;
  expanded = false;
  activeItemConfigs: ActiveItemConfig[] = [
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

  constructor(private router: Router) {}

  ngOnInit(): void {}
  ngAfterViewInit() {
    this.setDefaultActiveElement();
  }

  toggleExpanded = () => {
    this.expanded = !this.expanded;
    setTimeout(() => {
      this.setDefaultActiveElement();
    }, 300);
  };

  navigateTo(url: string) {
    this.expanded = false;
    this.router.navigate([url]);
  }

  setDefaultActiveElement() {
    const activeItem = this.activeItemConfigs.find((menu) => menu.route === this.activeItem);

    if (activeItem) {
      if (activeItem.menuItemIds.length !== 1) {
        this.expanded
          ? this.setActiveElement(document.getElementById(activeItem.menuItemIds[0]))
          : this.setActiveElement(document.getElementById(activeItem.menuItemIds[1]));
      } else {
        this.setActiveElement(document.getElementById(activeItem.menuItemIds[0]));
      }

      if (activeItem.shouldChangeExpanded) {
        this.expanded = !activeItem.shouldChangeExpanded;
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

  verifyActiveItemConfigExists(route) {
    return this.activeItemConfigs.some(function (c) {
      return c.route === route;
    });
  }
}
