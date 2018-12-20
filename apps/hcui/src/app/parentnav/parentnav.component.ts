import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Location } from '@angular/common';
import { filter } from 'node_modules/rxjs/operators';
import { AuthFacade } from '@hcworkspace/persist';
@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent implements OnInit {

  showItems$ = this.authService.isTrimbleAdmin$;

  menuData: any[];
  hideEstimates = false;
  hideMenu = false;
  @Input() menuData: any[];
  @Output() currentRouteChanged = new EventEmitter<string>();

  constructor(private router: Router, private location: Location, private authService: AuthFacade ) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentRouteChanged.emit(this.router.url);
        this.hideEstimates = (this.router.url === '/estimates' || this.router.url === '/estimates/view') ? true : false;
        this.hideMenu = this.router.url === '/takeoff' ? true : false;
      });
  }

  ngOnInit() {

    this.menuData = [
      { text: 'Drawings', link: '/drawings' },
      { text: 'Systems', link: '/material' },
      { text: 'Takeoff', link: '/takeoff' },
      { text: 'Ticksheet', link: '/ticksheet' },
      { text: 'Closeout', link: '/closeout' },
      // { text: "Account", link: "/account"  } 
    ];
  }

  goBack() {
    this.location.back();
  }

}
