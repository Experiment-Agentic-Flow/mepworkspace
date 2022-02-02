/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { DotNetRequestMessageService } from 'web-browser-bridge';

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
    let language = this.getUILanguage()
    this.translocoService.setActiveLang(language);
  }

  ngOnDestroy(): void {    
    this.unsubscribe.next();
  }

  getUILanguage(): string {
    let language = this.messageHandler.sendRequest('GetUILanguage');
    switch(language) {
      case 'en-en':
        language = 'en';
        break;
      case 'nl-nl':
      case 'nl-be':
        language = 'nl';
        break;
      case 'fr-fr':
      case 'fr-be':
        language = 'fr';
        break;
      case 'de-de':
        language = 'de';
        break;
      case 'ro-ro':
        language = 'ro';
        break;
      default:
        language = 'en';
        break;
    }
    return language;
  }
}
