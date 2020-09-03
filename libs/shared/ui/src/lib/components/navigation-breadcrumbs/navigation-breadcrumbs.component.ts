import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Breadcrumb } from './breadcrumb.model';

@Component({
  selector: 'hcworkspace-navigation-breadcrumbs',
  templateUrl: './navigation-breadcrumbs.component.html',
  styleUrls: ['./navigation-breadcrumbs.component.scss']
})
export class NavigationBreadcrumbsComponent implements OnInit {

  @Input() breadcrumbList: Breadcrumb[];
  @Input() maxItemsShown: number;

  constructor(private router: Router) { }

  ngOnInit() {
    this.breadcrumbList = [];

    this.maxItemsShown = 4;
  }

  // This allows us to re-use the component and doesn't force a page reload
  navigateToPath(path) {
    this.router.navigate([path]);
  }
}
