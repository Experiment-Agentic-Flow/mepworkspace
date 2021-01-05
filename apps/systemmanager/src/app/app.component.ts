/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: []
})
export class AppComponent {
  title = 'systemmanager';
  @HostListener('contextmenu', ['$event'])
    onRightClick(event) {
    event.preventDefault();
  }
}
