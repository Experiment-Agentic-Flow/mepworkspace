import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  accessTokenConstant,
  externalAuthenticationConstant,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { Subject, filter, takeUntil } from 'rxjs';
import { AptrinsicService } from '../../../../libs/shared/platform/gainsight/util/src';
import { environment } from '../environments/environment';
import { GainsightAccount, GainsightUser } from '../../../../libs/shared/platform/gainsight/model/src';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { loadMessages, locale } from 'devextreme/localization';
import { TranslocoService } from '@jsverse/transloco';

type DxLocaleMessages = Record<string, Record<string, string>>;

declare const require: (path: string) => DxLocaleMessages;

const enMessages = require('devextreme/localization/messages/en.json');
const nlMessages = require('devextreme/localization/messages/nl.json');
const deMessages = require('devextreme/localization/messages/de.json');

validateDevExtremeLicense();

// DevExtreme messages localization
loadMessages({
  en: {
    ...enMessages.en,
    // English: The DevExtreme message shown when a user presses on a drop down and the options are loaded
    'dxList-pageLoadingText': 'Loading…',
  },
  nl: {
    ...nlMessages.nl,
    // Dutch: The DevExtreme message shown when a user presses on a drop down and the options are loaded
    'dxList-pageLoadingText': 'Laden…',
  },
  de: {
    ...deMessages.de,
    // German: The DevExtreme message shown when a user presses on a drop down and the options are loaded
    'dxList-pageLoadingText': 'Laden…',
  },
});

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'electricaldomain';

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    // Set initial DevExtreme locale
    locale(this.translocoService.getActiveLang());

    // Keep DevExtreme locale in sync when Transloco language changes
    this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe((lang) => locale(lang));

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((x) => {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
