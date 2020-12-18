/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class DistributionRouter {
  constructor(private router: Router, private messageHandler: DotNetRequestMessageService)
  {}

  public navigate(page: string) {
    this.router.navigate([page]);
  }

  public onSelectionCommand(selection: string) { //TODO remove
    return this.messageHandler.sendRequest('OnSelectionCommand', [selection]);
  }
}
