import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AptrinsicService } from '../../../../libs/shared/platform/gainsight/util/src';
import { formatMessage, locale } from 'devextreme/localization';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, de: {}, nl: {} },
          translocoConfig: { availableLangs: ['en', 'de', 'nl'], defaultLang: 'en' },
        }),
      ],
      declarations: [AppComponent],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () => MockService(AptrinsicService),
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'electricaldomain'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('electricaldomain');
  });

  it('should localize filter-row operator labels for DevExtreme grids', () => {
    const expectedMessagesByLocale = {
      de: {
        'dxDataGrid-filterRowResetOperationText': 'Zurücksetzen',
        'dxDataGrid-filterRowOperationEquals': 'Ist gleich',
        'dxDataGrid-filterRowOperationNotEquals': 'Ist nicht gleich',
        'dxDataGrid-filterRowOperationLess': 'Kleiner als',
        'dxDataGrid-filterRowOperationLessOrEquals': 'Kleiner oder gleich',
        'dxDataGrid-filterRowOperationGreater': 'Größer als',
        'dxDataGrid-filterRowOperationGreaterOrEquals': 'Größer oder gleich',
        'dxDataGrid-filterRowOperationStartsWith': 'Beginnt mit',
        'dxDataGrid-filterRowOperationContains': 'Enthält',
        'dxDataGrid-filterRowOperationNotContains': 'Enthält nicht',
        'dxDataGrid-filterRowOperationEndsWith': 'Endet mit',
        'dxDataGrid-filterRowOperationBetween': 'Zwischen',
        'dxList-pageLoadingText': 'Laden…',
      },
      nl: {
        'dxDataGrid-filterRowResetOperationText': 'Reset',
        'dxDataGrid-filterRowOperationEquals': 'Gelijk aan',
        'dxDataGrid-filterRowOperationNotEquals': 'Niet gelijk aan',
        'dxDataGrid-filterRowOperationLess': 'Kleiner dan',
        'dxDataGrid-filterRowOperationLessOrEquals': 'Kleiner dan of gelijk aan',
        'dxDataGrid-filterRowOperationGreater': 'Groter dan',
        'dxDataGrid-filterRowOperationGreaterOrEquals': 'Groter dan of gelijk aan',
        'dxDataGrid-filterRowOperationStartsWith': 'Begint met',
        'dxDataGrid-filterRowOperationContains': 'Bevat',
        'dxDataGrid-filterRowOperationNotContains': 'Bevat niet',
        'dxDataGrid-filterRowOperationEndsWith': 'Eindigt met',
        'dxDataGrid-filterRowOperationBetween': 'Tussen',
        'dxList-pageLoadingText': 'Laden…',
      },
      en: {
        'dxDataGrid-filterRowResetOperationText': 'Reset',
        'dxDataGrid-filterRowOperationEquals': 'Equals',
        'dxDataGrid-filterRowOperationNotEquals': 'Does not equal',
        'dxDataGrid-filterRowOperationLess': 'Less than',
        'dxDataGrid-filterRowOperationLessOrEquals': 'Less than or equal to',
        'dxDataGrid-filterRowOperationGreater': 'Greater than',
        'dxDataGrid-filterRowOperationGreaterOrEquals': 'Greater than or equal to',
        'dxDataGrid-filterRowOperationStartsWith': 'Starts with',
        'dxDataGrid-filterRowOperationContains': 'Contains',
        'dxDataGrid-filterRowOperationNotContains': 'Does not contain',
        'dxDataGrid-filterRowOperationEndsWith': 'Ends with',
        'dxDataGrid-filterRowOperationBetween': 'Between',
        'dxList-pageLoadingText': 'Loading…',
      },
    } as const;

    for (const [language, expectedMessages] of Object.entries(expectedMessagesByLocale)) {
      locale(language);

      for (const [messageKey, expectedValue] of Object.entries(expectedMessages)) {
        expect(formatMessage(messageKey)).toBe(expectedValue);
      }
    }

    locale('en');
  });
});
