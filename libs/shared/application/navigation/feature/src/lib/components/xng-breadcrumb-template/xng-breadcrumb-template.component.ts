import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-xng-breadcrumb-template',
  templateUrl: './xng-breadcrumb-template.component.html',
  styleUrls: ['./xng-breadcrumb-template.component.scss'],
})
export class XngBreadcrumbTemplateComponent implements OnChanges {
  constructor(private router: Router) {
    // this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    this.router.onSameUrlNavigation = 'reload';
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (typeof changes.breadCrumbs.currentValue === 'string') {
      this.breadCrumbs = [
        {
          routeTranslationKey: changes.breadCrumbs.currentValue,
        },
      ];
    }
    console.log(this.breadCrumbs);
  }

  @Input() breadCrumbs: any;

  breadcrumbNavigateTo(url: string) {
    this.router.navigate([url]);
  }
}
