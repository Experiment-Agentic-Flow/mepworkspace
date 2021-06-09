import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Menu } from '../menu/menu';

@Component({
  selector: 'mep-app-menu',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
})
export class AppMenuComponent implements OnInit, AfterViewInit {
  @Input() menu: Menu[];
  activeItem: string;
  expanded = false;
  @ViewChild('menuNavigation') menuNavigation;

  constructor(private router: Router) {
    this.activeItem = window.location.href.split('/').pop(); //this.router.url.split('/').pop();
  }

  ngOnInit(): void {
    //this.setDefaultActiveElement();
  }
  ngAfterViewInit() {
    //this.setDefaultActiveElement();
  }
  toggleExpanded = () => {
    this.expanded = !this.expanded;
  };

  // setDefaultActiveElement() {
  //   switch (this.activeItem) {
  //     case 'estimates':
  //       this.setActiveElement(this.menuNavigation.nativeElement.querySelector('#menuEstimates'));
  //       break;
  //     case 'contracts':
  //       this.setActiveElement(document.getElementById('menuContracts'));
  //       break;
  //     case 'drawings':
  //       this.setActiveElement(document.getElementById('menuDrawings'));
  //       break;

  //     case 'systems':
  //       this.setActiveElement(document.getElementById('menuSystems'));
  //       break;
  //     case 'takeoff':
  //       this.setActiveElement(document.getElementById('menuTakeoff'));
  //       break;
  //     case 'ticksheet':
  //       this.setActiveElement(document.getElementById('menuTicksheet'));
  //       break;
  //     case 'graphical-takeoff':
  //       this.setActiveElement(document.getElementById('menuGraphicalTakeoff'));
  //       break;

  //     case 'estimate-takeoff/search':
  //       this.setActiveElement(document.getElementById('menuEstimateTakeoff'));
  //       break;

  //     case 'summary':
  //       this.setActiveElement(document.getElementById('menuSummary'));
  //       break;

  //     case 'mycontent':
  //       this.setActiveElement(document.getElementById('menuMycontent'));
  //       break;
  //     case 'sites':
  //       this.setActiveElement(document.getElementById('menuSites'));
  //       break;
  //     case 'contacts':
  //       this.setActiveElement(document.getElementById('menuContacts'));
  //       break;
  //     case 'labor':
  //       this.setActiveElement(document.getElementById('menuLabor'));
  //       break;
  //     case 'generalExpenses':
  //       this.setActiveElement(document.getElementById('menuGeneralExpenses'));
  //       break;

  //     case 'rentalEquipment':
  //       this.setActiveElement(document.getElementById('menuRentalEquipment'));
  //       break;
  //     case 'subContractors':
  //       this.setActiveElement(document.getElementById('menuSubContractors'));
  //       break;
  //     case 'finalPricing':
  //       this.setActiveElement(document.getElementById('menuFinalPricing'));
  //       break;
  //     case 'closeout':
  //       this.setActiveElement(document.getElementById('menuCloseout'));
  //       break;
  //   }
  // }
  // setActiveElement(element: Element) {
  //   const active = document.getElementsByClassName('active')[0];
  //   if (active) {
  //     if (active.classList == element.classList) {
  //       return;
  //     }
  //     active.classList.remove('active');
  //   }
  //   if (element) {
  //     element.classList.add('active');
  //   }
  // }
}
