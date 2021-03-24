import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Location } from '@angular/common';
import { filter } from 'node_modules/rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent implements OnInit {
  hideEstimates = false;
  @Input() menuData$: Observable<{ text: string, link: string, dataTest: string }[]>;
  @Input() showTopNav: boolean;
  @Output() currentRouteChanged = new EventEmitter<string>();

  constructor(private router: Router,
    private location: Location) {
  }

  ngOnInit() {
    // This sends the url to fix the dropdown menu not appearing under certain circumstances (e.g. refresh)
    this.currentRouteChanged.emit(this.router.url);

    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      var curRoute: string = this.router.url;
      this.currentRouteChanged.emit(curRoute);
      this.hideEstimates = (curRoute === '/estimates' || curRoute === '/estimates/view');
    });
  }

  goBack() {
    this.location.back();
  }
}
