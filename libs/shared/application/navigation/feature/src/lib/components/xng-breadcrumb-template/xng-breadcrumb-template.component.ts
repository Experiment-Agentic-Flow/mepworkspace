import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-xng-breadcrumb-template',
  templateUrl: './xng-breadcrumb-template.component.html',
  styleUrls: ['./xng-breadcrumb-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class XngBreadcrumbTemplateComponent {
  constructor(private router: Router) {}

  @Input() breadCrumbs: any;

  breadcrumbNavigateTo(url: string, parentUrl: string) {
    parentUrl
      ? this.router.navigateByUrl(parentUrl, { skipLocationChange: true }).then(() => this.router.navigate([url]))
      : this.router.navigate([url]);
  }
}
