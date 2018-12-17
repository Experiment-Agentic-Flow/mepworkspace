import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Location } from '@angular/common';
import { DxMenuComponent } from 'devextreme-angular';
import { filter } from 'node_modules/rxjs/operators';
@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent implements OnInit {

  menuOptions: any[];
  hideEstimates = false;
  hideMenu = false;
  @Input() menuData: any[];
  @Output() currentRouteChanged = new EventEmitter<string>();

  constructor(private router: Router, private location: Location) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentRouteChanged.emit(this.router.url);
          this.hideEstimates = (this.router.url === '/estimates' || this.router.url === '/estimates/view' )? true: false;
          this.hideMenu = this.router.url === '/takeoff' ? true : false;
      });
  }

  ngOnInit() {
    
  }

  goBack() {
    this.location.back();
  }
}
