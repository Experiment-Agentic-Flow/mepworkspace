import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { loader } from '../transloco.scope';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

defineCustomElements()

@Component({
    imports: [CommonModule, FormsModule, MatToolbarModule, TranslocoDirective],
    templateUrl: './page-not-found.component.html',
    styleUrl: './page-not-found.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
    ]
})
export class PageNotFoundComponent {

  constructor(translocoService: TranslocoService, route: ActivatedRoute) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? languageEnglish;
    setupTransloco(translocoService, lang);
    
  }
}
