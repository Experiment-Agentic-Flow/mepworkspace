/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'elementselector';

  constructor() { }

  ngOnInit() {
    const url = new URL(window.location.href);
    UserConfig.setParameters(url);
  }
}
