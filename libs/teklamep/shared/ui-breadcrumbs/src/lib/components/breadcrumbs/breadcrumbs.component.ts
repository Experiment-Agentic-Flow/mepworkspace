/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';
import { Breadcrumbs } from '../../models/breadcrumbs';

@Component({
  selector: 'contentselectorworkspacenew-breadcrumbs',
  templateUrl: './breadcrumbs.component.html',
  styleUrls: ['./breadcrumbs.component.scss']
})
export class BreadcrumbsComponent implements OnInit {
  // This can be extended to use the routing system
  // @validateAgainst(isValidBreadCrumbList(0, 5))
  @Input() breadcrumbs: Breadcrumbs;

  isListValid = false;
  isVisible = false;

  constructor() {}

  ngOnInit() {}
}
