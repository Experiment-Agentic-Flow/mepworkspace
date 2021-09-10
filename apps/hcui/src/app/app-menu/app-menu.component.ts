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
    setTimeout(() => {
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
  menu: ActiveItemConfig;
  menus:ActiveItemConfig[] = [
    {
      name: 'estimates',
      ids: ['menuEstimates'],
    },
    {
      name: 'drawings',
      ids: ['menuDrawings'],
    },
    {
      name: 'systems',
      ids: ['menuSystems'],
    },
    {
      name: 'takeoff',
      ids: ['menuTakeoff'],
    },
    {
      name: 'ticksheet',
      ids: ['menuTicksheet'],
    },
    {
      name: 'graphical-takeoff',
      ids: ['menuGraphicalTakeoff'],
    },
    {
      name: 'search',
      ids: ['menuEstimateTakeoff'],
    },
    {
      name: 'custom-item',
      ids: ['menuEstimateTakeoff'],
    },
    {
      name: 'favorites',
      ids: ['menuEstimateTakeoff'],
    },
    {
      name: 'audit-trail',
      ids: ['menuEstimateTakeoff'],
    },
    {
      name: 'summary',
      ids: ['menuSummary'],
    },
    {
      name: 'mycontent',
      ids: ['menuMycontent'],
      shouldChangeExpanded: true,
    },
    {
      name: 'mydistributors',
      ids: ['menuMyDistributors'],
    },
    {
      name: 'sites',
      ids: ['menuSites'],
      shouldChangeExpanded: true,
    },
    {
      name: 'contacts',
      ids: ['menuContacts'],
      shouldChangeExpanded: true,
    },
    {
      name: 'labor',
      ids: ['menuLabor', 'menuCloseout'],
    },
    {
      name: 'general-expenses',
      ids: ['menuGeneralExpenses', 'menuCloseout'],
    },
    {
      name: 'rental-equipment',
      ids: ['menuRentalEquipment', 'menuCloseout'],
    },
    {
      name: 'sub-contractors',
      ids: ['menuSubContractors', 'menuCloseout'],
    },
    {
      name: 'final-pricing',
      ids: ['menuFinalPricing', 'menuCloseout'],
    },
    {
      name: 'closeout',
      ids: ['menuCloseout'],
    },
    {
      name: 'attachments',
      ids: ['menuAttachments'],
    },
    {
      name: 'projects',
      ids: ['menuProjects'],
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
    this.menu = this.menus.find((menu) => menu.name === this.activeItem);

    if (this.menu) {
      if (this.menu.ids.length !== 1) {
        if (this.expanded) {
          this.setActiveElement(document.getElementById(this.menu.ids[0]));
        } else {
          this.setActiveElement(document.getElementById(this.menu.ids[1]));
        }
      } else {
        this.setActiveElement(document.getElementById(this.menu.ids[0]));
      }

      if (this.menu.shouldChangeExpanded) {
        this.expanded = !this.menu.shouldChangeExpanded;
      }
    }
  }

  setActiveElement(element: Element) {
    const active = document.getElementsByClassName('menu-active')[0];
    if (active) {
      if (element && active.classList == element.classList) {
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
}
