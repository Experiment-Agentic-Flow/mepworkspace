// I removed this component as it is not being used in twine and it's unit tests are failing.

// import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
// import { Router, NavigationEnd } from '@angular/router';
// import { Location } from '@angular/common';
// import { filter } from 'node_modules/rxjs/operators';
// import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
// @Component({
//   selector: 'mep-parentnav',
//   templateUrl: './parentnav.component.html',
//   styleUrls: ['./parentnav.component.scss']
// })
// export class ParentnavComponent implements OnInit {
//   licensed$ = this.licenseService.loaded$;
//   showItems$ = this.authService.isTrimbleAdmin$;
//   hideEstimates = false;
//   hideMenu = false;
//   @Input() menuData: any[];
//   @Output() currentRouteChanged = new EventEmitter<string>();

//   constructor(private router: Router, 
//     private location: Location, 
//     private licenseService: LicenseFacade,
//     private authService: AuthFacade ) 
//     {
//     this.router.events
//       .pipe(filter(event => event instanceof NavigationEnd))
//       .subscribe(( ) => {
//         this.currentRouteChanged.emit(this.router.url);
//         this.hideEstimates = (this.router.url === '/estimates' || this.router.url === '/estimates/view') ? true : false;
//         this.hideMenu = this.router.url === '/takeoff' || this.router.url === '/estimates'  ? true : false;
//       });
//   }

//   ngOnInit() { }

//   goBack() {
//     this.location.back();
//   }

// }
