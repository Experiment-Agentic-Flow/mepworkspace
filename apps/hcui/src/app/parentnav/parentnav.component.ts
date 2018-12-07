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
       // console.log(this.router.url);
        this.currentRouteChanged.emit(this.router.url);
          this.hideEstimates = (this.router.url === '/estimates' || this.router.url === '/estimates/view' )? true: false;
          this.hideMenu = this.router.url === '/takeoff' ? true : false;
      });
  }

  // onClick(e: any) {
  //   e.itemElement.selected = true;
  //   this.router.navigate([e.itemData.link]);
  // }

  ngOnInit() {
    // this.menuData = [
    //   //  { text: "Estimate", link: "/estimates" },
    //   { text: 'Drawings', link: '/drawings' },
    //   //{ text: "Settings", link: "/settings"  },
    //   { text: 'Systems', link: '/material' },
    //   { text: 'Takeoff', link: '/takeoff' },
    //   { text: 'Ticksheet', link: '/ticksheet' },
    //   { text: 'Closeout', link: '/closeout' },
    //   { text: 'Items', link: '/item' }//,
    //   //  { text: "Item", link: "/presentation" },
    //  // { text: "Account", link: "/account"  }
    // ];
  }

  goBack() {
    this.location.back();
  }
}
