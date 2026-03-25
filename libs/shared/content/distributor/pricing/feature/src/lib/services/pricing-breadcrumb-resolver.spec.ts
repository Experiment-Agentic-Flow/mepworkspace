import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { PricingBreadcrumbResolver } from './pricing-breadcrumb-resolver';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ActivatedRouteSnapshot } from '@angular/router';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: PricingBreadcrumbResolver;
  let actions$: Subject<any>;
  const scope = [{ scope: 'distributorPricing' }, { scope: 'test' }];

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        PricingBreadcrumbResolver,
        provideMockStore({}),
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scope,
          },
          multi: true,
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(PricingBreadcrumbResolver);
  });

  it('should load display the pricing breadcrumbs', () => {
    const transloco = TestBed.inject(TranslocoService);

    jest.spyOn(transloco, 'translate').mockReturnValue('Pricing Results');

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: 'Pricing Results',
      path: 'pricing/pricing-results',
    };

    const route: ActivatedRouteSnapshot = <any>{
      data: {
        routeTranslationKey: 'priceResults',
      },
    };

    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });
});
