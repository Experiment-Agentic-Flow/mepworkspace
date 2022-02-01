/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { DotNetRequestMessageService } from 'web-browser-bridge';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  private unsubscribe = new Subject();

  constructor(
    private translocoService: TranslocoService,
    private messageHandler: DotNetRequestMessageService
  ) {}

  ngOnInit(): void {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess'),
        takeUntil(this.unsubscribe)
      )
      .subscribe((event) => {
        let language =  this.messageHandler.sendRequest('GetUILanguage');
        this.translocoService.setActiveLang(language);
      });
  }

  ngOnDestroy(): void {    
    this.unsubscribe.next();
  }
}
