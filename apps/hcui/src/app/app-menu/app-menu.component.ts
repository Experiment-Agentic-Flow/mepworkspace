import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Menu } from '../menu/menu';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
})
export class AppMenuComponent implements OnInit, AfterViewInit {
  @Input() menu: Menu[];
  @Input('activeMenuItem') set activeMenuItem(value: string) {
    this.activeItem = value;
    setTimeout(() => {
      this.setDefaultActiveElement();
    }, 300);
  }

  activeItem: string;
  expanded = false;
  @ViewChild('menuNavigation') menuNavigation;

  constructor() {}

  ngOnInit(): void {}
  ngAfterViewInit() {
    this.setDefaultActiveElement();
  }
  toggleExpanded = () => {
    this.expanded = !this.expanded;
  };

  setDefaultActiveElement() {
    switch (this.activeItem) {
      case 'estimates':
        this.setActiveElement(document.getElementById('menuEstimates'));
        this.expanded = false;
        break;
      case 'drawings':
        this.setActiveElement(document.getElementById('menuDrawings'));
        this.expanded = false;
        break;

      case 'systems':
        this.setActiveElement(document.getElementById('menuSystems'));
        this.expanded = false;
        break;
      case 'takeoff':
        this.setActiveElement(document.getElementById('menuTakeoff'));
        this.expanded = false;
        break;
      case 'ticksheet':
        this.setActiveElement(document.getElementById('menuTicksheet'));
        this.expanded = false;
        break;
      case 'graphical-takeoff':
        this.setActiveElement(document.getElementById('menuGraphicalTakeoff'));
        this.expanded = false;
        break;

      case 'search':
      case 'custom-item':
      case 'favorites':
      case 'audit-trail':
        this.setActiveElement(document.getElementById('menuEstimateTakeoff'));
        this.expanded = false;
        break;

      case 'summary':
        this.setActiveElement(document.getElementById('menuSummary'));
        this.expanded = false;
        break;

      case 'mycontent':
        this.setActiveElement(document.getElementById('menuMycontent'));
        this.expanded = false;
        break;
      case 'sites':
        this.setActiveElement(document.getElementById('menuSites'));
        this.expanded = false;
        break;
      case 'contacts':
        this.setActiveElement(document.getElementById('menuContacts'));
        this.expanded = false;
        break;
      case 'labor':
        //this.setActiveElement(document.getElementById('menuLabor'));
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;
      case 'general-expenses':
        //this.setActiveElement(document.getElementById('menuGeneralExpenses'));
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;

      case 'rental-equipment':
        //this.setActiveElement(document.getElementById('menuRentalEquipment'));
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;
      case 'sub-contractors':
        //this.setActiveElement(document.getElementById('menuSubContractors'));
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;
      case 'final-pricing':
        //this.setActiveElement(document.getElementById('menuFinalPricing'));
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;
      case 'closeout':
        this.setActiveElement(document.getElementById('menuCloseout'));
        break;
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
