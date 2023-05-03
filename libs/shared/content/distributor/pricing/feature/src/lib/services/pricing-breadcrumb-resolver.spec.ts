import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { PricingBreadcrumbResolver } from './pricing-breadcrumb-resolver';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ActivatedRouteSnapshot } from '@angular/router';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: PricingBreadcrumbResolver;
  let actions$: Subject<any>;
  const scope = [{ scope: 'distributorPricing' }, { scope: 'test' }];

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
    imports: [TranslocoTestingModule],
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(PricingBreadcrumbResolver);
  });

  it('should load display the pricing breadcrumbs', () => {
    const transloco = TestBed.inject(TranslocoService);

    spyOn(transloco, 'translate')
        .withArgs('priceResults', Object({}), 'en')
        .and.returnValue('Pricing Results');

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: 'Pricing Results',
      path: 'summary/pricing/pricing-results',
    };

    const route: ActivatedRouteSnapshot = <any>{
        routeConfig: {
            path: 'pricing-results',
        },
        data: {
            routeTranslationKey: 'priceResults'
        },
    };

    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });
});
