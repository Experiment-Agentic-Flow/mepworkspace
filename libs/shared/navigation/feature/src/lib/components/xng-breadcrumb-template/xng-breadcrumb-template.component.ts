import { Component, Input, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'mep-xng-breadcrumb-template',
  templateUrl: './xng-breadcrumb-template.component.html',
  styleUrls: ['./xng-breadcrumb-template.component.scss'],
})
export class XngBreadcrumbTemplateComponent implements OnInit, OnDestroy {
  constructor() {}

  @Input() breadCrumbs: any;

  ngOnInit(): void {}

  ngOnDestroy(): void {}
}
