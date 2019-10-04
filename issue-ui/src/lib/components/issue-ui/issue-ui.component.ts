/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-issue-ui',
  templateUrl: './issue-ui.component.html',
  styleUrls: ['./issue-ui.component.scss']
})
export class IssueUiComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }


  isReloadIssuesButtonEnabled(): boolean {
    return false;
  }

  isCloseButtonEnabled(): boolean {
    return false;
  }
}
