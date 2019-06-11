import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Location } from '@angular/common';
import { filter } from 'node_modules/rxjs/operators';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent implements OnInit {
  // licensed$ = this.licenseService.loaded$;
  showItems$ = this.authService.isTrimbleAdmin$;
  hideEstimates = false;
  @Input() menuData: any[];
  @Input() showTopNav: boolean;
  @Output() currentRouteChanged = new EventEmitter<string>();

  constructor(private router: Router, 
    private location: Location, 
    private licenseService: LicenseFacade,
    private authService: AuthFacade ) 
    {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(( ) => {
        var curRoute : string = this.router.url;
        this.currentRouteChanged.emit(curRoute);
        this.hideEstimates = (curRoute === '/estimates' || curRoute === '/estimates/view');
      });
  }

  ngOnInit() { }

  goBack() {
    this.location.back();
  }

}
