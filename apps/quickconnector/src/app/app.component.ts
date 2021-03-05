/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'quickconnector';
  @HostListener('contextmenu', ['$event'])
    onRightClick(event) {
    //event.preventDefault();
  }
}
