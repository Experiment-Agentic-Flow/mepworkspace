import { MenuConfigFactory } from './../menu/menu-config-factory';
import { MenuType } from './../menu/menu-type';
import { MenuOptions } from './../menu/menu-options';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit {
  menuOptions$: Observable<MenuOptions>;

  constructor(private menuConfigFactory: MenuConfigFactory, private router: Router) {}

  ngOnInit(): void {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.setMenuOptions();
      }
    });

    this.setMenuOptions();
  }
  setMenuOptions() {
    const routeUrl = this.router.url.split('/').pop();
    switch (routeUrl) {
      case 'estimates':
      case 'contracts':
      case 'mycontent':
      case 'sites':
      case 'contacts':
        this.menuOptions$ = this.menuConfigFactory.getMenuOptions(MenuType.Home);
        break;
      case 'drawings':
      case 'systems':
      case 'takeoff':
      case 'ticksheet':
      case 'graphical-takeoff':
      case 'estimate-takeoff':
      case 'quick':
      case 'audit-trail':
      case 'custom-item':
      case 'search':
      case 'summary':
      case 'labor':
      case 'generalExpenses':
      case 'rentalEquipment':
      case 'subContractors':
      case 'finalPricing':
      case 'closeout':
        this.menuOptions$ = this.menuConfigFactory.getMenuOptions(MenuType.Estimates);
        break;
    }
  }
}
