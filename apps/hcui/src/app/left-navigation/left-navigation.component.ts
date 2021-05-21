import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { MenuConfigFactory } from './../menu/menu-config-factory';
import { Component, OnInit } from '@angular/core';
import { MenuType } from '../menu/menu-type';
import { MenuOptions } from '../menu/menu-options';

@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit {
  menuOptions: MenuOptions;
  constructor(private menuConfigFactory: MenuConfigFactory) {}

  ngOnInit(): void {
    this.menuOptions = this.menuConfigFactory.getMenuOptions(MenuType.Estimates);
  }
}
