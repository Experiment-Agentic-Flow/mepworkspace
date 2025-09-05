import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SharedContentPricingStateService } from './shared-content-pricing-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SharedContentPricingStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        SharedContentPricingStateService,
        {
          provide: TranslocoService,
          useFactory: () =>
            MockService(TranslocoService, <any>{
              selectTranslateObject() {
                return of({ summary: 'Summary' });
              },
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              title$: of('estimate-name'),
            }),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              sessionToken$: EMPTY,
            }),
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);
    expect(subject).toBeTruthy();
  });

  it('should build the starting breadcrumb', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);

    const emits = [];
    subject.startingBreadcrumb$.subscribe((breadcrumb) => emits.push(breadcrumb));

    expect(emits[0].length).toEqual(2);
    expect(emits[0][0]).toEqual({ name: 'estimate-name', path: '/summary' });
    expect(emits[0][1]).toEqual({ name: 'Summary', path: '/summary' });
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable from the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(MepAuthenticateFacade);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });
});
