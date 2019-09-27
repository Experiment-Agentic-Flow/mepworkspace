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
  @Input() breadcrumbs: Breadcrumbs;

  isListValid = false;
  isVisible = false;

  constructor() {}

  ngOnInit() {
    if (
      this.breadcrumbs.breadcrumbLevels.length > 0 &&
      this.breadcrumbs.breadcrumbLevels.length <= 5
    ) {
      this.isListValid = true;
    }

    if (this.breadcrumbs.overviewPage.linkName || this.isListValid) {
      this.isVisible = true;
    }
  }
}
