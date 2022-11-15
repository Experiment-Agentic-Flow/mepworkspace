import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-xng-breadcrumb-template',
  templateUrl: './xng-breadcrumb-template.component.html',
  styleUrls: ['./xng-breadcrumb-template.component.scss'],
})
export class XngBreadcrumbTemplateComponent {
  constructor() {}

  @Input() breadCrumbs: any;
}
