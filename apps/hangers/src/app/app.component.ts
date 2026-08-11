/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { from, map, Observable } from 'rxjs';

validateDevExtremeLicense();

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit {
  title = 'hangers';

  constructor(
    private translocoService: TranslocoService,
    private messageHandler: DotNetRequestMessageService
  ) {}

  ngOnInit(): void {
    let language = this.getUILanguage();
    language.subscribe((language) => {
      this.translocoService.setActiveLang(language);
    });
  }

  getUILanguage(): Observable<string> {
    return from<any>(this.messageHandler.sendRequestAsync('GetUILanguage')).pipe(
      map((language) => {
        switch (language) {
          case 'en-en':
            return 'en';
          case 'nl-nl':
          case 'nl-be':
            return 'nl';
          case 'fr-fr':
          case 'fr-be':
            return 'fr';
          case 'de-de':
            return 'de';
          case 'ro-ro':
            return 'ro';
          default:
            return 'en';
        }
      })
    );
  }
}
