/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Component({
  selector: 'mep-hangers-shell',
  templateUrl: './hangers-shell.component.html',
  styleUrls: ['./hangers-shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HangersShellComponent implements OnInit {
  constructor(private messageHandler: DotNetRequestMessageService) {}

  ngOnInit() {}

  // Send OnResizeCommand to the client side, in order to be able to resize the
  // entire window, without changing the client source code
  ngAfterViewInit() {
    this.messageHandler.sendRequestAsync('OnResizeCommand', [window.screen.width, window.screen.height]);
  }
}
