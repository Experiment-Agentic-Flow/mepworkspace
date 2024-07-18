/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'hangers';

  constructor(
    private translocoService: TranslocoService,
    private messageHandler: DotNetRequestMessageService
  ) {}

  async ngOnInit(): Promise<void> {
    let language = await this.getUILanguage()
    this.translocoService.setActiveLang(language);
  }

  async getUILanguage(): Promise<string> {
    let language = await this.messageHandler.sendRequestAsync<string>('GetUILanguage');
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
