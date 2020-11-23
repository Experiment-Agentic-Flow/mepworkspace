/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
//import { DotNetRequestMessageService } from '@calculationworkspace/web-browser-bridge';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class DistributionRouter {
  constructor(private router: Router) //private messageHandler: DotNetRequestMessageService
  {}

  public navigate(page: string) {
    this.onSwitchingPage(page.toUpperCase());
    this.router.navigate([page]);
  }

  private onSwitchingPage(page: string): void {
    //this.messageHandler.sendRequest('OnSwitchingPage', [page]);
  }
}
