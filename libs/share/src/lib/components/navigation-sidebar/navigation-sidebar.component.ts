import {Component, OnInit, Input, Output, EventEmitter, AfterViewInit} from '@angular/core';
import { Router } from '@angular/router';
import { ActiveArea } from '../../../../../item-manager/src/lib/models/active-area';
import { NavigationElement } from '../../models/navigation-list.model';

@Component({
  selector: 'mep-navigation-sidebar',
  templateUrl: './navigation-sidebar.component.html',
  styleUrls: ['./navigation-sidebar.component.scss']
})
export class NavigationSidebarComponent implements OnInit, AfterViewInit {
  @Input() navData: NavigationElement[];
  @Output() itemSelected = new EventEmitter<ActiveArea>();

  constructor(private router: Router) { }

  ngOnInit() {
  }

  ngAfterViewInit(): void {
    const currentRouterNavItem = this.navData.find(navElement => this.router.url.endsWith(navElement.path));
    if (currentRouterNavItem) {
      this.itemSelected.emit(currentRouterNavItem.area);
    }
  }

  selectActiveArea(selectedArea: ActiveArea) {
    this.itemSelected.emit(selectedArea);
  }
}
