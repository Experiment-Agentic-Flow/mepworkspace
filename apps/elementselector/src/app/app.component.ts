/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-root',
  styleUrls: [],
  templateUrl: './app.component.html'
})
export class AppComponent {
  /**
   * Title  of app
   */
  title = 'elementselector';
  @HostListener('contextmenu', ['$event'])
    onRightClick(event) {
    event.preventDefault();
  }
}
